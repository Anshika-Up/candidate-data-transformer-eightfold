/**
 * Purpose: Holds state across the pipeline.
 * Inputs: Initial config and inputs.
 * Outputs: Context object.
 * Dependencies: None.
 * Why this module exists: Prevents prop drilling.
 */
export class PipelineContext {
    constructor(csvPath, resumePath, config = {}) {
        this.csvPath = csvPath || null;
        this.resumePath = resumePath || null;
        this.config = config;
    }
}