const fs = require('fs');
const path = require('path');

const dirs = [
    'config', 'input', 'output', 'src/ingestion', 'src/extraction', 
    'src/normalizers', 'src/core', 'src/provenance', 'src/projection', 
    'src/pipeline', 'src/models', 'src/schemas', 'src/errors', 'src/utils', 'tests'
];

dirs.forEach(d => fs.mkdirSync(path.join(__dirname, d), { recursive: true }));

const header = (purpose, inputs, outputs, deps, why) => `/**
 * Purpose: ${purpose}
 * Inputs: ${inputs}
 * Outputs: ${outputs}
 * Dependencies: ${deps}
 * Why this module exists: ${why}
 */
`;

const files = {
    'config/default.config.json': `{
  "outputFields": ["candidateId", "fullName", "emails", "phones", "location", "skills", "education", "experience", "links", "headline", "yearsExperience", "provenance", "overallConfidence"]
}`,
    'config/custom.config.json': `{
  "fieldRename": {}
}`,
    'config/confidence.json': `{
  "resume": 0.95,
  "csv": 0.85,
  "agreementBonus": 0.05,
  "ambiguityPenalty": 0.20
}`,
    '.gitignore': `node_modules/\noutput/\n.env\nscaffold.cjs\n`,
    
    'README.md': `# Candidate Data Transformer\n\n## Architecture\nUses Clean Architecture principles.\n\n## Folder Structure\nSee src/\n\n## Data Flow\nCLI -> Pipeline -> Output\n\n## Installation\n\`npm install\`\n\n## Running\n\`node src/index.js\`\n`,

    'src/utils/Logger.js': header(
        "Centralized logging utility.",
        "Strings or objects to log.",
        "Console output.",
        "None.",
        "Prevents scattered console.log() calls and allows log levels."
    ) + `export class Logger {
    static info(message) { console.log(\`[INFO] \${message}\`); }
    static warn(message) { console.warn(\`[WARN] \${message}\`); }
    static error(message, err) { console.error(\`[ERROR] \${message}\`, err || ''); }
    static debug(message) { console.debug(\`[DEBUG] \${message}\`); }
}`,

    'src/utils/Constants.js': header(
        "Store hardcoded constants like regex and confidence rules.",
        "None.",
        "Exported constants.",
        "None.",
        "Avoids magic strings across the codebase."
    ) + `export const Constants = {
    // TODO: Define phone, email, date regexes
    REGEX: {},
    SKILL_ALIASES: {},
    COUNTRIES: {}
};`,

    'src/errors/ValidationError.js': header(
        "Custom error for schema validation failures.",
        "Error message.",
        "Error instance.",
        "None.",
        "Allows catching specific validation issues."
    ) + `export class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ValidationError';
    }
}`,

    'src/errors/ParseError.js': header(
        "Custom error for parsing failures.",
        "Error message.",
        "Error instance.",
        "None.",
        "Allows graceful handling of corrupted files."
    ) + `export class ParseError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ParseError';
    }
}`,

    'src/errors/ConfigurationError.js': header(
        "Custom error for invalid configuration.",
        "Error message.",
        "Error instance.",
        "None.",
        "Ensures system won't run with bad configs."
    ) + `export class ConfigurationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ConfigurationError';
    }
}`,

    'src/models/Candidate.js': header(
        "Canonical Data Model for a Candidate.",
        "Raw candidate data.",
        "Candidate instance.",
        "None.",
        "Ensures strict object shape consistency across the pipeline."
    ) + `export class Candidate {
    constructor(data = {}) {
        // TODO: Map all fields, default to null
        this.candidateId = data.candidateId || null;
        this.fullName = data.fullName || null;
        this.emails = data.emails || [];
        this.phones = data.phones || [];
        this.location = data.location || null;
        this.skills = data.skills || [];
        this.education = data.education || [];
        this.experience = data.experience || [];
        this.links = data.links || [];
        this.headline = data.headline || null;
        this.yearsExperience = data.yearsExperience || null;
        this.provenance = data.provenance || [];
        this.overallConfidence = data.overallConfidence || 0;
    }
}`,

    'src/models/Source.js': header(
        "Model representing a data source.",
        "Source metadata.",
        "Source instance.",
        "None.",
        "Standardizes source representation."
    ) + `export class Source {
    constructor(type, path) {
        this.type = type; // e.g., 'resume', 'csv'
        this.path = path;
    }
}`,

    'src/models/Config.js': header(
        "Model representing runtime configuration.",
        "Config JSON.",
        "Config instance.",
        "None.",
        "Standardizes configuration access."
    ) + `export class Config {
    constructor(configData) {
        // TODO: Store config fields
    }
}`,

    'src/ingestion/CSVReader.js': header(
        "Reads raw CSV files.",
        "File path.",
        "Raw CSV rows.",
        "csv-parser, fs.",
        "Separates physical I/O from extraction logic."
    ) + `export class CSVReader {
    async read(filePath) {
        // TODO: Implement CSV reading
        return [];
    }
}`,

    'src/ingestion/ResumeReader.js': header(
        "Reads raw PDF files.",
        "File path.",
        "Raw PDF text.",
        "pdf-parse, fs.",
        "Separates physical I/O from extraction logic."
    ) + `export class ResumeReader {
    async read(filePath) {
        // TODO: Implement PDF parsing
        return "";
    }
}`,

    'src/extraction/CSVExtractor.js': header(
        "Extracts Candidate from raw CSV rows.",
        "Raw CSV row.",
        "Candidate object.",
        "Candidate model.",
        "Encapsulates mapping logic for CSV."
    ) + `import { Candidate } from '../models/Candidate.js';

export class CSVExtractor {
    extract(rawRows) {
        // TODO: Map raw rows to Canonical Candidate objects
        return [];
    }
}`,

    'src/extraction/ResumeExtractor.js': header(
        "Extracts Candidate from raw PDF text.",
        "Raw text.",
        "Candidate object.",
        "Candidate model.",
        "Encapsulates mapping logic for Resume."
    ) + `import { Candidate } from '../models/Candidate.js';

export class ResumeExtractor {
    extract(rawText) {
        // TODO: Apply regex/NLP to map text to Canonical Candidate
        return new Candidate();
    }
}`,

    'src/normalizers/phone.js': header(
        "Normalizes phone numbers.",
        "Raw string.",
        "E.164 formatted string or null.",
        "None.",
        "Ensures consistent phone formatting."
    ) + `export function normalizePhone(rawPhone) {
    // TODO: Implement E.164 conversion
    return rawPhone;
}`,

    'src/normalizers/date.js': header(
        "Normalizes dates.",
        "Raw string.",
        "YYYY-MM formatted string or null.",
        "None.",
        "Ensures consistent date formatting."
    ) + `export function normalizeDate(rawDate) {
    // TODO: Implement YYYY-MM conversion
    return rawDate;
}`,

    'src/normalizers/skills.js': header(
        "Normalizes skills.",
        "Array of raw skills.",
        "Array of standard skills.",
        "Constants (Skill aliases).",
        "Resolves synonyms like ReactJS -> React."
    ) + `export function normalizeSkills(skillsArray) {
    // TODO: Implement synonym mapping
    return skillsArray;
}`,

    'src/core/matcher.js': header(
        "Groups candidates based on identity.",
        "Array of Candidate objects.",
        "Array of Candidate groups (arrays).",
        "None.",
        "Identifies duplicates across sources based on Email, Phone, Name."
    ) + `export class Matcher {
    group(candidates) {
        // TODO: Implement identity resolution
        return [candidates];
    }
}`,

    'src/core/merger.js': header(
        "Merges grouped candidates into a single canonical candidate.",
        "Group of matching Candidate objects.",
        "Single Candidate object.",
        "Resolver, ProvenanceTracker.",
        "Consolidates duplicate records."
    ) + `import { Candidate } from '../models/Candidate.js';

export class Merger {
    merge(candidateGroup) {
        // TODO: Implement field-level merging
        return new Candidate();
    }
}`,

    'src/core/resolver.js': header(
        "Resolves conflicts between duplicate fields.",
        "Multiple conflicting values.",
        "Winning value.",
        "Confidence engine.",
        "Determines which source's value should be kept."
    ) + `export class Resolver {
    resolve(field, values) {
        // TODO: Choose highest confidence value
        return values[0] || null;
    }
}`,

    'src/core/confidence.js': header(
        "Calculates confidence scores.",
        "Source type, field context.",
        "Numeric score.",
        "Config.",
        "Provides probabilistic scoring for data accuracy."
    ) + `export class ConfidenceEngine {
    calculate(source, agreementCount) {
        // TODO: Implement scoring logic based on config
        return 0.85;
    }
}`,

    'src/provenance/ProvenanceTracker.js': header(
        "Tracks origin of each field.",
        "Field name, value, source, method, confidence.",
        "Provenance record.",
        "None.",
        "Maintains audit trail of where data came from."
    ) + `export class ProvenanceTracker {
    constructor() {
        this.records = [];
    }

    track(field, value, source, method, confidence) {
        // TODO: Push provenance object to records
        this.records.push({ field, value, source, method, confidence });
    }

    getProvenance() {
        return this.records;
    }
}`,

    'src/projection/ConfigProjector.js': header(
        "Applies output configuration to canonical candidate.",
        "Candidate object, Config object.",
        "Projected final object.",
        "None.",
        "Allows dynamic field renaming and visibility without altering core logic."
    ) + `export class ConfigProjector {
    project(candidate, config) {
        // TODO: Apply field renaming and removal based on config
        return candidate;
    }
}`,

    'src/schemas/config.schema.js': header(
        "Validates configuration files.",
        "Config object.",
        "Validation result.",
        "Zod.",
        "Prevents bad config from breaking the pipeline."
    ) + `import { z } from 'zod';

export const ConfigSchema = z.object({
    // TODO: Define config schema
});`,

    'src/schemas/output.schema.js': header(
        "Validates canonical output.",
        "Candidate object.",
        "Validation result.",
        "Zod.",
        "Ensures output strictly matches the API contract."
    ) + `import { z } from 'zod';

export const OutputSchema = z.object({
    // TODO: Define output schema
});`,

    'src/pipeline/PipelineContext.js': header(
        "Holds state across the pipeline.",
        "Initial config and inputs.",
        "Context object.",
        "None.",
        "Prevents prop drilling."
    ) + `export class PipelineContext {
    constructor(configPath) {
        this.configPath = configPath;
        // TODO: Store loaded config and candidates
    }
}`,

    'src/pipeline/PipelineResult.js': header(
        "Wraps the final pipeline execution result.",
        "Success boolean, data, errors.",
        "Result object.",
        "None.",
        "Standardizes pipeline responses."
    ) + `export class PipelineResult {
    constructor(success, data = null, error = null) {
        this.success = success;
        this.data = data;
        this.error = error;
    }
}`,

    'src/pipeline/Pipeline.js': header(
        "Orchestrates the entire candidate processing flow.",
        "PipelineContext.",
        "PipelineResult.",
        "All core modules.",
        "Acts as the controller for the Clean Architecture."
    ) + `import { PipelineResult } from './PipelineResult.js';
import { Logger } from '../utils/Logger.js';

export class Pipeline {
    async execute(context) {
        Logger.info('Starting pipeline execution...');
        // TODO: Implement full pipeline flow
        return new PipelineResult(true, {});
    }
}`,

    'src/index.js': header(
        "CLI Entry Point.",
        "Command line arguments.",
        "CLI side effects.",
        "Commander, Pipeline.",
        "Provides user interface for the transformer."
    ) + `import { program } from 'commander';
import { Pipeline } from './pipeline/Pipeline.js';
import { PipelineContext } from './pipeline/PipelineContext.js';
import { Logger } from '../utils/Logger.js';

program
  .name('candidate-data-transformer')
  .description('Transforms candidate data from multiple sources into a canonical profile.')
  .option('--csv <path>', 'Path to CSV input')
  .option('--resume <path>', 'Path to PDF resume input')
  .option('--config <path>', 'Path to configuration file')
  .action(async (options) => {
      try {
          Logger.info('Initializing Application...');
          const context = new PipelineContext(options.config);
          const pipeline = new Pipeline();
          const result = await pipeline.execute(context);
          
          if (result.success) {
              Logger.info('Pipeline executed successfully.');
          } else {
              Logger.error('Pipeline failed.', result.error);
          }
      } catch (err) {
          Logger.error('Fatal error occurred.', err);
      }
  });

// Execute
program.parse(process.argv);`
};

Object.entries(files).forEach(([filePath, content]) => {
    fs.writeFileSync(path.join(__dirname, filePath), content.trim() + '\\n');
});
console.log('Scaffolding complete.');
