/**
 * Purpose: Wraps the final pipeline execution result.
 * Inputs: Success boolean, data, errors.
 * Outputs: Result object.
 * Dependencies: None.
 * Why this module exists: Standardizes pipeline responses.
 */
export class PipelineResult {
    constructor(success, data = null, error = null) {
        this.success = success;
        this.data = data;
        this.error = error;
    }
}