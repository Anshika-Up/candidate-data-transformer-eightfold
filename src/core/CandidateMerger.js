/**
 * Purpose: Merges grouped candidates into a single canonical candidate.
 * Inputs: Group of matching Candidate objects (with source metadata).
 * Outputs: Single Canonical Candidate object.
 * Dependencies: ConflictResolver, ProvenanceTracker.
 * Why this module exists: Consolidates duplicate records without losing data.
 */
import { Candidate } from '../models/Candidate.js';
import { deterministicHash } from '../utils/objectUtils.js';

export class CandidateMerger {
    constructor(resolver, provenanceTracker) {
        this.resolver = resolver;
        this.provenanceTracker = provenanceTracker;
    }

    merge(candidateGroup) {
        if (!Array.isArray(candidateGroup) || candidateGroup.length === 0) {
            return new Candidate();
        }

        const merged = new Candidate();
        
        // We assume candidateId is consistent within the group
        merged.candidateId = candidateGroup[0].candidateId || candidateGroup[0].id || null;

        // Gather all values per field, attaching the candidate as context for the resolver
        const gathered = {
            fullName: [], location: [], headline: [], yearsExperience: [],
            emails: [], phones: [], skills: [], education: [], experience: [], links: []
        };

        // Gather array contexts
        candidateGroup.forEach(candidate => {
            // Scalar fields
            if (candidate.fullName) gathered.fullName.push({ value: candidate.fullName, candidate });
            if (candidate.location) gathered.location.push({ value: candidate.location, candidate });
            if (candidate.headline) gathered.headline.push({ value: candidate.headline, candidate });
            if (candidate.yearsExperience !== null && candidate.yearsExperience !== undefined) {
                gathered.yearsExperience.push({ value: candidate.yearsExperience, candidate });
            }
            
            // Array fields
            if (candidate.emails) gathered.emails.push(...candidate.emails);
            if (candidate.phones) gathered.phones.push(...candidate.phones);
            if (candidate.skills) candidate.skills.forEach(skill => gathered.skills.push({ value: skill, candidate }));
            if (candidate.education) gathered.education.push(...candidate.education);
            if (candidate.experience) gathered.experience.push(...candidate.experience);
            if (candidate.links) gathered.links.push(...candidate.links);
        });

        // 1. Array Merging
        merged.emails = [...new Set(gathered.emails)];
        merged.phones = [...new Set(gathered.phones)];
        merged.links = [...new Set(gathered.links)];
        
        // Deep deduplication
        merged.education = this._deduplicateObjects(gathered.education);
        merged.experience = this._deduplicateObjects(gathered.experience);

        // Advanced Skill Merging (objects with confidence and sources)
        merged.skills = this._mergeSkills(gathered.skills);

        // 2. Scalar Merging
        merged.fullName = this._resolveScalar('fullName', gathered.fullName);
        merged.location = this._resolveScalar('location', gathered.location);
        merged.headline = this._resolveScalar('headline', gathered.headline);
        merged.yearsExperience = this._resolveScalar('yearsExperience', gathered.yearsExperience);

        return merged;
    }

    _mergeSkills(gatheredSkills) {
        const skillMap = new Map();
        gatheredSkills.forEach(item => {
            const skillName = item.value;
            const source = item.candidate._source;
            if (!skillMap.has(skillName)) {
                skillMap.set(skillName, new Set());
            }
            if (source) skillMap.get(skillName).add(source);
        });

        const result = [];
        for (const [name, sourcesSet] of skillMap.entries()) {
            const sources = Array.from(sourcesSet);
            
            // Determine base confidence from the highest source
            const baseConfidences = sources.map(src => this.resolver.confidenceEngine.calculateFieldConfidence(src));
            const maxBase = baseConfidences.length > 0 ? Math.max(...baseConfidences) : 0.5;
            
            // Apply agreement bonus if it came from multiple sources
            const bonus = sources.length > 1 ? this.resolver.confidenceEngine.config.agreementBonus : 0;
            let confidence = Math.min(1.0, maxBase + bonus);
            
            result.push({
                name,
                confidence: Number(confidence.toFixed(2)),
                sources
            });
        }
        return result;
    }

    _deduplicateObjects(arr) {
        const seen = new Set();
        return arr.filter(item => {
            const hash = deterministicHash(item);
            if (seen.has(hash)) return false;
            seen.add(hash);
            return true;
        });
    }

    _resolveScalar(fieldName, valueContexts) {
        if (valueContexts.length === 0) return null;
        
        // Delegate to resolver which tracks provenance and picks the highest confidence value
        return this.resolver.resolve(fieldName, valueContexts);
    }
}
