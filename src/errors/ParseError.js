/**
 * Purpose: Custom error for parsing failures.
 * Inputs: Error message.
 * Outputs: Error instance.
 * Dependencies: None.
 * Why this module exists: Allows graceful handling of corrupted files.
 */
export class ParseError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ParseError';
    }
}