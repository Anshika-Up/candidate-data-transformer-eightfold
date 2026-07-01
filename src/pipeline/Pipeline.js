/**
 * Purpose: Orchestrates the entire candidate processing flow.
 * Inputs: PipelineContext.
 * Outputs: PipelineResult.
 * Dependencies: All core modules.
 * Why this module exists: Acts as the controller for the Clean Architecture.
 */
import fs from 'fs-extra';
import path from 'path';
import { CSVReader } from '../ingestion/CSVReader.js';
import { ResumeReader } from '../ingestion/ResumeReader.js';
import { CSVExtractor } from '../extraction/CSVExtractor.js';
import { ResumeExtractor } from '../extraction/ResumeExtractor.js';
import { CandidateNormalizer } from '../core/CandidateNormalizer.js';
import { Matcher } from '../core/matcher.js';
import { CandidateMerger } from '../core/CandidateMerger.js';
import { ConflictResolver } from '../core/ConflictResolver.js';
import { ConfidenceEngine } from '../core/ConfidenceEngine.js';
import { ProvenanceTracker } from '../provenance/ProvenanceTracker.js';
import { ConfigProjector } from '../projection/ConfigProjector.js';
import { SchemaValidator } from '../schemas/SchemaValidator.js';
import { PipelineResult } from './PipelineResult.js';
import { Logger } from '../utils/Logger.js';
import { configSchema } from '../schemas/config.schema.js';

export class Pipeline {
    async execute(context) {
        try {
            Logger.info('Pipeline execution started.');
            
            // Validate config on boot
            let safeConfig;
            try {
                safeConfig = configSchema.parse(context.config || {});
            } catch (err) {
                Logger.error(`Invalid configuration: ${err.message}`);
                return new PipelineResult(false, null, [`Config Error: ${err.message}`]);
            }

            const allCandidates = [];
            const pipelineErrors = [];

            // Decoupled Source Registry 
            const sources = [
                { id: 'csv', path: context.csvPath, reader: CSVReader, extractor: CSVExtractor },
                { id: 'resume', path: context.resumePath, reader: ResumeReader, extractor: ResumeExtractor }
            ];

            // 1 & 2. Ingestion & Extraction 
            for (const source of sources) {
                if (source.path) {
                    try {
                        const reader = new source.reader();
                        const rawData = await reader.read(source.path);
                        const extractor = new source.extractor();
                        let candidates = extractor.extract(rawData);
                        
                        // Ensure it's an array
                        if (!Array.isArray(candidates)) candidates = [candidates];
                        
                        candidates.forEach(c => {
                            c._source = source.id;
                            allCandidates.push(c);
                        });
                    } catch (err) {
                        Logger.warn(`${source.id.toUpperCase()} Processing failed (Skipping): ${err.message}`);
                        pipelineErrors.push(`${source.id} Error: ${err.message}`);
                    }
                }
            }

            if (allCandidates.length === 0) {
                Logger.error('No candidates could be extracted from any source.');
                return new PipelineResult(false, null, pipelineErrors);
            }

            // 3. Normalization 
            const normalizer = new CandidateNormalizer();
            normalizer.normalize(allCandidates);

            // 4. Identity Matching
            const matcher = new Matcher();
            const candidateGroups = matcher.group(allCandidates);

            // Dependency Injection Setup
            const confidenceEngine = new ConfidenceEngine(safeConfig.confidence);
            const provenanceTracker = new ProvenanceTracker();
            const resolver = new ConflictResolver(confidenceEngine, provenanceTracker);
            const merger = new CandidateMerger(resolver, provenanceTracker);
            const projector = new ConfigProjector(safeConfig);
            const validator = new SchemaValidator();

            const finalProfiles = [];

            // 5. Merging & Conflict Resolution
            for (const group of candidateGroups) {
                const mergedCandidate = merger.merge(group);
                
                mergedCandidate.provenance = provenanceTracker.getProvenance();
                const fieldScores = mergedCandidate.provenance.map(p => p.confidence);
                mergedCandidate.overallConfidence = confidenceEngine.calculateOverallConfidence(fieldScores);

                // 6. Projection
                const projectedOutput = projector.project(mergedCandidate);

                // 7. Validation
                const validationResult = validator.validate(projectedOutput);
                if (!validationResult.success) {
                    Logger.warn(`Validation issues found: ${validationResult.errors.join(', ')}`);
                }

                finalProfiles.push(validationResult.data || projectedOutput);
                provenanceTracker.records = []; 
            }

            // 8. Save Output
            const outputPath = path.resolve(process.cwd(), 'output', 'candidate-profile.json');
            await fs.ensureDir(path.dirname(outputPath));
            await fs.writeJson(outputPath, finalProfiles, { spaces: 2 });
            
            Logger.info(`Pipeline executed successfully. Saved to ${outputPath}`);
            return new PipelineResult(true, finalProfiles);

        } catch (error) {
            Logger.error(`Pipeline execution failed: ${error.message}`);
            return new PipelineResult(false, null, error);
        }
    }
}