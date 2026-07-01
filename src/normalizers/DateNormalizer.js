/**
 * Purpose: Normalizes dates to YYYY-MM.
 * Inputs: Raw date string.
 * Outputs: YYYY-MM formatted string or null.
 * Dependencies: None.
 * Why this module exists: Prevents formatting mismatches (e.g., 01/2020 vs Jan 2020) during data merging.
 */

export function normalizeDate(rawDate) {
    if (!rawDate || typeof rawDate !== 'string') return null;

    const parsed = new Date(rawDate);
    if (isNaN(parsed.getTime())) {
        return null;
    }

    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}
