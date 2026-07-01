/**
 * Purpose: Canonical Data Model for a Candidate.
 * Inputs: Raw candidate data.
 * Outputs: Candidate instance.
 * Dependencies: None.
 * Why this module exists: Ensures strict object shape consistency across the pipeline.
 */
export class Candidate {
    constructor(data = {}) {
        // TODO: Map all fields, default to null
        this.candidateId = data.candidateId || null;
        this.fullName = data.fullName || null;
        this.emails = data.emails || [];
        this.phones = data.phones || [];
        this.location = data.location || null;
        this.skills = data.skills || [];
        this.education = data.education || [];
        this.experience = data.experience || [];
        this.links = data.links || [];
        this.headline = data.headline || null;
        this.yearsExperience = data.yearsExperience || null;
        this.provenance = data.provenance || [];
        this.overallConfidence = data.overallConfidence || 0;
    }
}