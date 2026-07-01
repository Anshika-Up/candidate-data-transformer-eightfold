/**
 * Purpose: Applies output configuration to canonical candidate.
 * Inputs: Candidate object, Config object.
 * Outputs: Projected final object.
 * Dependencies: None.
 * Why this module exists: Allows dynamic field renaming and visibility without altering core logic.
 */
export class ConfigProjector {
    constructor(config) {
        this.config = config || {
            outputFields: [],
            fieldRename: {},
            missingValuePolicy: 'null', // 'null', 'omit', 'empty'
            showConfidence: true,
            showProvenance: true
        };
    }

    project(candidate) {
        const output = {};
        
        // Use requested fields, fallback to all keys if outputFields is empty/missing
        const fieldsToProcess = Array.isArray(this.config.outputFields) && this.config.outputFields.length > 0
            ? this.config.outputFields
            : Object.keys(candidate); 

        for (const field of fieldsToProcess) {
            // 1. Visibility Toggles
            if (field === 'overallConfidence' && this.config.showConfidence === false) continue;
            if (field === 'provenance' && this.config.showProvenance === false) continue;

            let value = candidate[field];

            // 2. Missing Value Policy
            const isMissing = value === null || value === undefined || (Array.isArray(value) && value.length === 0);
            
            if (isMissing) {
                if (this.config.missingValuePolicy === 'omit') continue;
                if (this.config.missingValuePolicy === 'empty') {
                    value = Array.isArray(candidate[field]) ? [] : '';
                } else {
                    value = null; // Default policy
                }
            }

            // 3. Renaming & Nested Mapping
            // If the field is in the rename map, use that path. Otherwise use the original field name.
            const targetPath = this.config.fieldRename[field] || field;
            
            this._setNestedValue(output, targetPath, value);
        }

        return output;
    }

    /**
     * Helper to safely set deeply nested values using dot notation.
     * Example: _setNestedValue(obj, 'meta.profile.id', 123)
     */
    _setNestedValue(obj, path, value) {
        const parts = path.split('.');
        let current = obj;
        
        for (let i = 0; i < parts.length - 1; i++) {
            const part = parts[i];
            if (!current[part]) {
                current[part] = {}; // Create nested object if it doesn't exist
            }
            current = current[part];
        }
        
        current[parts[parts.length - 1]] = value;
    }
}