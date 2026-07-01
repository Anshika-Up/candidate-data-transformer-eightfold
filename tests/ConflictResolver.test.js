import { jest } from '@jest/globals';
import { ConflictResolver } from '../src/core/ConflictResolver.js';

describe('ConflictResolver', () => {
    // Mock the ConfidenceEngine to return predictable scores
    const mockEngine = { calculateFieldConfidence: (src) => src === 'resume' ? 0.95 : 0.85 };
    const mockTracker = { track: jest.fn() };
    const resolver = new ConflictResolver(mockEngine, mockTracker);

    beforeEach(() => jest.clearAllMocks());

    test('returns null for empty context', () => {
        expect(resolver.resolve('fullName', [])).toBe(null);
    });

    test('picks the highest confidence value', () => {
        const contexts = [
            { value: 'CSV Name', candidate: { _source: 'csv' } },
            { value: 'Resume Name', candidate: { _source: 'resume' } }
        ];
        
        expect(resolver.resolve('fullName', contexts)).toBe('Resume Name');
        // Ensure provenance was actively tracked
        expect(mockTracker.track).toHaveBeenCalledWith('fullName', 'Resume Name', 'resume', 'conflict-resolution', 0.95);
    });
});
