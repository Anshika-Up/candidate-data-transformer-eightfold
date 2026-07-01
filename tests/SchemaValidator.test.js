import { SchemaValidator } from '../src/schemas/SchemaValidator.js';

describe('SchemaValidator', () => {
    const validator = new SchemaValidator();

    test('successfully validates a well-formed canonical candidate', () => {
        const data = {
            candidate_id: 1,
            full_name: 'Valid Name',
            emails: ['test@example.com'],
            phones: ['+1234567890'],
            overallConfidence: 0.9
        };
        const result = validator.validate(data);
        expect(result.success).toBe(true);
    });

    test('fails safely on invalid emails and phones without crashing', () => {
        const data = {
            full_name: '', // Cannot be empty
            emails: ['invalid-email'],
            phones: ['abc'] // Does not match E.164 regex
        };
        const result = validator.validate(data);
        
        expect(result.success).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
        
        // Assert meaningful errors mapped from Zod
        const errorString = result.errors.join('|');
        expect(errorString).toContain("Full name cannot be empty");
        expect(errorString).toContain("Invalid email");
        expect(errorString).toContain("Invalid E.164 phone");
    });
});
