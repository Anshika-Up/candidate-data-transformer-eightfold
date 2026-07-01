/**
 * Purpose: Normalizes emails.
 * Inputs: Array of raw emails.
 * Outputs: Deduplicated, lowercase, trimmed array of emails.
 * Dependencies: None.
 * Why this module exists: Email is the primary key for identity matching, must be perfectly strict.
 */

export function normalizeEmails(emailsArray) {
    if (!Array.isArray(emailsArray)) return [];

    const normalized = emailsArray
        .filter(e => typeof e === 'string' && e.trim().length > 0)
        .map(e => e.trim().toLowerCase());

    return [...new Set(normalized)];
}
