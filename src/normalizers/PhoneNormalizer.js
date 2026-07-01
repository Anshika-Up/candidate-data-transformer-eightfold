/**
 * Purpose: Normalizes phone numbers to E.164.
 * Inputs: Raw phone string.
 * Outputs: E.164 formatted string or null.
 * Dependencies: None.
 * Why this module exists: Ensures strict consistency for identity matching (Phone is a primary key).
 */

export function normalizePhone(rawPhone) {
    if (!rawPhone || typeof rawPhone !== 'string') return null;
    
    // Strip everything except digits and leading plus
    let digits = rawPhone.replace(/(?!^\+)[^\d]/g, '');
    
    if (digits.length === 0) return null;
    
    // Heuristic: If 10 digits and no plus, assume +91 (India) as per requirements
    if (digits.length === 10 && !digits.startsWith('+')) {
        digits = '+91' + digits;
    } else if (!digits.startsWith('+')) {
        digits = '+' + digits; // Best effort E.164
    }
    
    return digits;
}
