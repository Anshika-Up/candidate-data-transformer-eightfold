/**
 * Purpose: Resolves conflicts between duplicate fields across different sources.
 * Inputs: Field name, array of competing value contexts.
 * Outputs: Winning value.
 * Dependencies: ConfidenceEngine, ProvenanceTracker.
 * Why this module exists: Ensures deterministic resolution of conflicting data (e.g., Resume vs CSV).
 */

export class ConflictResolver {
    constructor(confidenceEngine, provenanceTracker) {
        this.confidenceEngine = confidenceEngine;
        this.provenanceTracker = provenanceTracker;
    }

    resolve(fieldName, valueContexts) {
        // Unknown becomes null. Never invent information.
        if (!Array.isArray(valueContexts) || valueContexts.length === 0) {
            return null;
        }

        let winningValue = null;
        let highestConfidence = -1;
        let winningSource = null;

        for (const context of valueContexts) {
            const { value, candidate } = context;
            
            if (value === null || value === undefined) {
                continue;
            }

            // Extract the origin source of this candidate (e.g., 'resume' or 'csv')
            // In a complete pipeline, the Extractor attaches _source metadata.
            const source = candidate._source || 'unknown'; 
            
            // Delegate scoring to the Confidence Engine (Resume = 0.95, CSV = 0.85)
            const confidence = this.confidenceEngine.calculateFieldConfidence(source);

            // Keep the value with the strictly highest confidence
            if (confidence > highestConfidence) {
                highestConfidence = confidence;
                winningValue = value;
                winningSource = source;
            } else if (confidence === highestConfidence && winningValue !== null) {
                // Tie-breaker: Deterministic string fallback
                const strValue = String(value);
                const strWinning = String(winningValue);
                if (strValue > strWinning) {
                    winningValue = value;
                    winningSource = source;
                }
            }
        }

        // Maintain the audit trail for the winning value
        if (winningValue !== null && this.provenanceTracker) {
            this.provenanceTracker.track(
                fieldName, 
                winningValue, 
                winningSource, 
                'conflict-resolution', 
                highestConfidence
            );
        }

        return winningValue;
    }
}
