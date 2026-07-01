import { normalizePhone } from '../normalizers/PhoneNormalizer.js';
import { normalizeDate } from '../normalizers/DateNormalizer.js';
import { normalizeSkills } from '../normalizers/SkillNormalizer.js';
import { normalizeEmails } from '../normalizers/EmailNormalizer.js';
import { normalizeCountry } from '../normalizers/CountryNormalizer.js';

export class CandidateNormalizer {
    normalize(candidates) {
        if (!Array.isArray(candidates)) return [];
        
        candidates.forEach(candidate => {
            if (candidate.phones) candidate.phones = candidate.phones.map(normalizePhone).filter(Boolean);
            if (candidate.emails) candidate.emails = normalizeEmails(candidate.emails);
            if (candidate.skills) candidate.skills = normalizeSkills(candidate.skills);
            if (candidate.location) candidate.location = normalizeCountry(candidate.location);
            // Date normalizer could be applied to nested objects here via utility
        });
        
        return candidates;
    }
}
