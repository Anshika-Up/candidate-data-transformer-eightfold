/**
 * Purpose: Model representing a data source.
 * Inputs: Source metadata.
 * Outputs: Source instance.
 * Dependencies: None.
 * Why this module exists: Standardizes source representation.
 */
export class Source {
    constructor(type, path) {
        this.type = type; // e.g., 'resume', 'csv'
        this.path = path;
    }
}