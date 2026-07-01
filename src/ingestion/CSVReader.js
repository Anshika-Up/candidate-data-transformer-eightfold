/**
 * Purpose: Reads raw CSV files.
 * Inputs: File path.
 * Outputs: Raw CSV rows.
 * Dependencies: csv-parser, fs.
 * Why this module exists: Separates physical I/O from extraction logic.
 */
import fs from 'fs-extra';
import csv from 'csv-parser';
import { ParseError } from '../errors/ParseError.js';

export class CSVReader {
    async read(filePath) {
        if (!await fs.pathExists(filePath)) {
            throw new ParseError(`CSV file not found at path: ${filePath}`);
        }

        return new Promise((resolve, reject) => {
            const results = [];
            fs.createReadStream(filePath)
                .on('error', (err) => reject(new ParseError(`Failed to read CSV stream: ${err.message}`)))
                .pipe(csv())
                .on('data', (data) => results.push(data))
                .on('end', () => resolve(results))
                .on('error', (err) => reject(new ParseError(`Failed to parse CSV: ${err.message}`)));
        });
    }
}