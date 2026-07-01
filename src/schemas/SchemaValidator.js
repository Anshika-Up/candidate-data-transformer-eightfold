/**
 * Purpose: Validates the final canonical output using Zod.
 * Inputs: The projected JSON object.
 * Outputs: Validation result with meaningful errors if failed.
 * Dependencies: zod, ValidationError.
 * Why this module exists: Guarantees the final output strictly adheres to the API contract, failing safely rather than crashing.
 */
import { z } from 'zod';
import { ValidationError } from '../errors/ValidationError.js';

// Define the expected strict Zod schema for a Canonical Candidate
export const canonicalSchema = z.object({
    // Core identity fields
    candidate_id: z.union([z.string(), z.number()]).nullable().optional(),
    full_name: z.string().min(1, "Full name cannot be empty").optional(),
    
    // Strictly formatted arrays
    emails: z.array(z.string().email("Invalid email format")).optional(),
    phones: z.array(
        // E.164 format: Optional +, 1-15 digits
        z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid E.164 phone format")
    ).optional(),
    
    location: z.object({
        country: z.string().optional()
    }).optional(),
    skills: z.array(z.object({
        name: z.string(),
        confidence: z.number().min(0).max(1),
        sources: z.array(z.string())
    })).optional(),
    education: z.array(z.any()).optional(),
    experience: z.array(z.any()).optional(),
    
    links: z.array(z.string().url("Invalid URL format")).optional(),
    headline: z.string().nullable().optional(),
    yearsExperience: z.number().nonnegative("Years experience cannot be negative").nullable().optional(),
    
    overallConfidence: z.number().min(0).max(1).optional(),
    provenance: z.array(z.any()).optional()
}).passthrough(); // Allow pass-through for any custom nested projection mappings

export class SchemaValidator {
    /**
     * Validates an object against the canonical Zod schema.
     * @param {Object} data - The projected candidate data
     * @returns {Object} { success: boolean, data?: Object, errors?: string[] }
     */
    validate(data) {
        try {
            // safeParse ensures the application never crashes on validation failure
            const result = canonicalSchema.safeParse(data);
            
            if (result.success) {
                return { success: true, data: result.data, errors: [] };
            } else {
                const issues = result.error.issues || result.error.errors || [];
                // Map Zod errors into a human-readable list of meaningful string messages
                const errorMessages = issues.map(err => 
                    `Field '${err.path.join('.') || 'root'}' failed validation: ${err.message}`
                );
                return { success: false, data: null, errors: errorMessages };
            }
        } catch (err) {
            // Failsafe for complete structural breakdown
            return { success: false, data: null, errors: [`Fatal validation error: ${err.message}`] };
        }
    }
}
