/**
 * Purpose: Extracts Candidate from raw PDF text.
 * Inputs: Raw text.
 * Outputs: Candidate object.
 * Dependencies: Candidate model.
 * Why this module exists: Encapsulates mapping logic for Resume.
 */
import { Candidate } from '../models/Candidate.js';

export class ResumeExtractor {
    extract(rawText) {
        if (typeof rawText !== 'string') {
            return new Candidate();
        }

        const data = {};
        
        // Basic Regex Extraction (Future: move to Constants)
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        // Naive phone extraction for demonstration
        const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;

        const emails = rawText.match(emailRegex) || [];
        const phones = rawText.match(phoneRegex) || [];

        // Deduplicate
        if (emails.length > 0) data.emails = [...new Set(emails)];
        if (phones.length > 0) data.phones = [...new Set(phones)];

        // Extracting name from the first line heuristically
        const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        if (lines.length > 0) {
            data.fullName = lines[0]; // Heuristic: Assume first non-empty line is the name
        }

        return new Candidate(data);
    }
}