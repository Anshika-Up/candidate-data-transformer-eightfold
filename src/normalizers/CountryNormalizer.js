/**
 * Purpose: Normalizes country names.
 * Inputs: Raw country string.
 * Outputs: ISO-2 country code or original trimmed string.
 * Dependencies: None.
 * Why this module exists: Consolidates regional discrepancies (e.g. India vs IND) to standard forms.
 */

export function normalizeCountry(rawCountry) {
    if (!rawCountry || typeof rawCountry !== 'string') return null;

    const lower = rawCountry.toLowerCase().trim();
    
    const countryMap = {
        'india': 'IN',
        'ind': 'IN',
        'in': 'IN',
        'united states': 'US',
        'usa': 'US',
        'us': 'US',
        'united kingdom': 'GB',
        'uk': 'GB',
        'gb': 'GB'
    };

    return countryMap[lower] || rawCountry.trim();
}
