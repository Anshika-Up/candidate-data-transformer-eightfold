import { ConfigProjector } from '../src/projection/ConfigProjector.js';

describe('ConfigProjector', () => {
    test('renames fields and handles visibility policies', () => {
        const config = {
            outputFields: ['candidateId', 'fullName', 'overallConfidence'],
            fieldRename: { 'candidateId': 'id', 'fullName': 'profile.name' },
            missingValuePolicy: 'omit',
            showConfidence: false, // Forces overallConfidence to be dropped despite outputFields
            showProvenance: false
        };
        const projector = new ConfigProjector(config);
        
        const candidate = {
            candidateId: 1,
            fullName: 'John Doe',
            overallConfidence: 0.9,
            emails: ['test@test.com'] // should be omitted since not in outputFields
        };

        const result = projector.project(candidate);
        
        // Assert field selection, rename mapping, nested mapping, and visibility toggles
        expect(result).toEqual({ id: 1, profile: { name: 'John Doe' } });
        expect(result.overallConfidence).toBeUndefined(); 
        expect(result.emails).toBeUndefined();
    });
});
