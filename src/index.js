/**
 * Purpose: CLI Entry Point.
 * Inputs: Command line arguments.
 * Outputs: CLI side effects.
 * Dependencies: Commander, Pipeline.
 * Why this module exists: Provides user interface for the transformer.
 */
import { program } from 'commander';
import fs from 'fs-extra';
import { Pipeline } from './pipeline/Pipeline.js';
import { PipelineContext } from './pipeline/PipelineContext.js';
import { Logger } from './utils/Logger.js';

program
  .name('candidate-data-transformer')
  .description('Transforms candidate data from multiple sources into a canonical profile.')
  .option('--csv <path>', 'Path to CSV input')
  .option('--resume <path>', 'Path to PDF resume input')
  .option('--config <path>', 'Path to configuration file')
  .action(async (options) => {
      try {
          Logger.info('Initializing Application...');

          if (!options.csv && !options.resume) {
              Logger.error('You must provide at least one input source (--csv or --resume).');
              process.exit(1);
          }

          let configJson = {};
          if (options.config) {
              if (await fs.pathExists(options.config)) {
                  configJson = await fs.readJson(options.config);
              } else {
                  Logger.warn(`Config file not found at ${options.config}. Using empty config.`);
              }
          }

          // Merge base confidence scores if they don't exist in the provided config
          if (!configJson.confidence) {
              try {
                  configJson.confidence = await fs.readJson('config/confidence.json');
              } catch (e) {
                  // Fallback to default instantiated by the ConfidenceEngine itself
              }
          }

          const context = new PipelineContext(options.csv, options.resume, configJson);
          const pipeline = new Pipeline();
          
          const result = await pipeline.execute(context);
          
          if (!result.success) {
              Logger.error('Pipeline execution aborted due to errors.', result.error);
              process.exit(1);
          }

      } catch (err) {
          Logger.error(`Fatal CLI error: ${err.message}`);
          process.exit(1);
      }
  });

// Execute
program.parse(process.argv);