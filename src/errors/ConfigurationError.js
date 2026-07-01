/**
 * Purpose: Custom error for invalid configuration.
 * Inputs: Error message.
 * Outputs: Error instance.
 * Dependencies: None.
 * Why this module exists: Ensures system won't run with bad configs.
 */
export class ConfigurationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ConfigurationError';
    }
}