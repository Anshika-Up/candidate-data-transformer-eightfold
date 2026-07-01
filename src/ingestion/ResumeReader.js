/**
 * Purpose: Reads raw PDF files.
 * Inputs: File path.
 * Outputs: Raw PDF text.
 * Dependencies: pdf-parse, fs.
 * Why this module exists: Separates physical I/O from extraction logic.
 */
import fs from 'fs-extra';
import { ParseError } from '../errors/ParseError.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

export class ResumeReader {
    async read(filePath) {
        if (!await fs.pathExists(filePath)) {
            throw new ParseError(`Resume PDF not found at path: ${filePath}`);
        }

        try {
            if (filePath.toLowerCase().endsWith('.txt')) {
                return await fs.readFile(filePath, 'utf-8');
            } else {
                const dataBuffer = await fs.readFile(filePath);
                const data = await pdf(dataBuffer);
                return data.text;
            }
        } catch (err) {
            throw new ParseError(`Failed to parse resume: ${err.message}`);
        }
    }
}