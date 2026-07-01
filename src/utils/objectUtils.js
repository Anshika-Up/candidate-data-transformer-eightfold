import crypto from 'crypto';

/**
 * Generates a deterministic hash for an object by deep sorting its keys.
 * This guarantees that {a:1, b:2} and {b:2, a:1} produce the exact same hash.
 * @param {any} obj 
 * @returns {string} MD5 hex hash
 */
export function deterministicHash(obj) {
    if (obj === null || obj === undefined) return '';
    if (typeof obj !== 'object') return String(obj);
    
    let stringified;
    
    if (Array.isArray(obj)) {
        // Map arrays recursively
        stringified = JSON.stringify(obj.map(deterministicHash));
    } else {
        // Sort object keys alphabetically
        const sortedKeys = Object.keys(obj).sort();
        const sortedObj = {};
        for (const key of sortedKeys) {
            sortedObj[key] = typeof obj[key] === 'object' ? deterministicHash(obj[key]) : obj[key];
        }
        stringified = JSON.stringify(sortedObj);
    }
    
    return crypto.createHash('md5').update(stringified).digest('hex');
}
