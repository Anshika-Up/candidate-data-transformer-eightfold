/**
 * Purpose: Calculates confidence scores for extracted data.
 * Inputs: Source type, agreement/ambiguity flags, field confidence arrays.
 * Outputs: Bounded numeric confidence scores (0.0 to 1.0).
 * Dependencies: Configuration (for base scores).
 * Why this module exists: Probabilistic evaluation of data accuracy across heterogeneous sources.
 */

export class ConfidenceEngine {
    constructor(config) {
        // Default config fallback, usually injected from config/confidence.json
        this.config = config || {
            resume: 0.95,
            csv: 0.85,
            agreementBonus: 0.05,
            ambiguityPenalty: 0.20
        };
    }

    /**
     * Calculates confidence for a single field based on its source and context.
     * @param {string} source - The origin source ('resume', 'csv', etc.)
     * @param {boolean} hasAgreement - True if multiple sources agreed on this exact value
     * @param {boolean} isAmbiguous - True if the extracted value is potentially ambiguous/malformed
     * @returns {number} The calculated field confidence bounded between 0.0 and 1.0.
     */
    calculateFieldConfidence(source, hasAgreement = false, isAmbiguous = false) {
        const lowerSource = (source || 'unknown').toLowerCase();
        
        // Base score from config, fallback to 0.5 for unknown sources
        let score = this.config[lowerSource] !== undefined ? this.config[lowerSource] : 0.5;

        // Apply dynamic modifiers
        if (hasAgreement) {
            score += this.config.agreementBonus;
        }
        if (isAmbiguous) {
            score -= this.config.ambiguityPenalty;
        }

        // Clamp between 0.0 and 1.0 to ensure deterministic bounds
        return Number(Math.max(0.0, Math.min(1.0, score)).toFixed(2));
    }

    /**
     * Calculates the overall profile confidence.
     * @param {number[]} fieldConfidences - Array of all field confidence scores in the candidate profile
     * @returns {number} The overall average confidence score.
     */
    calculateOverallConfidence(fieldConfidences) {
        if (!Array.isArray(fieldConfidences) || fieldConfidences.length === 0) {
            return 0;
        }

        // Calculates a simple average. Extensible for weighted averages (e.g. Email > Headline)
        const sum = fieldConfidences.reduce((acc, curr) => acc + curr, 0);
        const average = sum / fieldConfidences.length;
        
        return Number(average.toFixed(2));
    }
}
