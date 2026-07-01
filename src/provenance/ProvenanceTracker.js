/**
 * Purpose: Tracks origin of each field.
 * Inputs: Field name, value, source, method, confidence.
 * Outputs: Provenance record.
 * Dependencies: None.
 * Why this module exists: Maintains audit trail of where data came from.
 */
export class ProvenanceTracker {
    constructor() {
        this.records = [];
    }

    track(field, value, source, method, confidence) {
        this.records.push({
            field,
            value,
            source,
            method,
            confidence
        });
    }

    getProvenance() {
        return this.records;
    }
}