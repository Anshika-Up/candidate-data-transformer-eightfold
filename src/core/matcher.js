/**
 * Purpose: Groups candidates based on identity.
 * Inputs: Array of Candidate objects.
 * Outputs: Array of Candidate groups (arrays).
 * Dependencies: None.
 * Why this module exists: Identifies duplicates across sources based on Email, Phone, Name.
 */
export class Matcher {
    group(candidates) {
        if (!Array.isArray(candidates) || candidates.length === 0) {
            return [];
        }

        const groups = [];

        for (const candidate of candidates) {
            let matchedGroup = null;

            // Check if candidate matches any existing group
            for (const group of groups) {
                if (this._isMatch(candidate, group)) {
                    matchedGroup = group;
                    break;
                }
            }

            if (matchedGroup) {
                matchedGroup.push(candidate);
            } else {
                groups.push([candidate]);
            }
        }

        return groups;
    }

    /**
     * Checks if a candidate belongs to a group based on strict hierarchy:
     * 1. Email
     * 2. Phone
     * 3. Normalized Name
     */
    _isMatch(candidate, group) {
        for (const existing of group) {
            // 1. Email Match
            if (this._hasIntersection(candidate.emails, existing.emails)) return true;
            
            // 2. Phone Match
            if (this._hasIntersection(candidate.phones, existing.phones)) return true;
            
            // 3. Name Match
            if (candidate.fullName && existing.fullName) {
                const name1 = candidate.fullName.toLowerCase().trim();
                const name2 = existing.fullName.toLowerCase().trim();
                if (name1 === name2) return true;
            }
        }
        return false;
    }

    _hasIntersection(arr1, arr2) {
        if (!Array.isArray(arr1) || !Array.isArray(arr2) || arr1.length === 0 || arr2.length === 0) return false;
        
        // Use Set for O(1) lookups -> O(N + M) overall complexity
        const set2 = new Set(arr2);
        return arr1.some(item => set2.has(item));
    }
}