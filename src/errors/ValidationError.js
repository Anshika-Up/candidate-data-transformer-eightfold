/**
 * Purpose: Custom error for schema validation failures.
 * Inputs: Error message.
 * Outputs: Error instance.
 * Dependencies: None.
 * Why this module exists: Allows catching specific validation issues.
 */
export class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ValidationError';
    }
}