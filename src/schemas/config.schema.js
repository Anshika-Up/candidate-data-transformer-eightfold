import { z } from 'zod';

export const configSchema = z.object({
    outputFields: z.array(z.string()).optional(),
    fieldRename: z.record(z.string()).optional().default({}),
    missingValuePolicy: z.enum(['null', 'omit', 'empty']).optional().default('null'),
    showConfidence: z.boolean().optional().default(true),
    showProvenance: z.boolean().optional().default(true),
    confidence: z.object({
        resume: z.number().min(0).max(1).optional().default(0.95),
        csv: z.number().min(0).max(1).optional().default(0.85),
        agreementBonus: z.number().min(0).max(1).optional().default(0.05),
        ambiguityPenalty: z.number().min(0).max(1).optional().default(0.20)
    }).optional()
}).passthrough();