import { ConfidenceEngine } from '../src/core/ConfidenceEngine.js';

describe('ConfidenceEngine', () => {
    const engine = new ConfidenceEngine({ resume: 0.95, csv: 0.85, agreementBonus: 0.05, ambiguityPenalty: 0.20 });

    test('calculates base field confidence', () => {
        expect(engine.calculateFieldConfidence('resume')).toBe(0.95);
        expect(engine.calculateFieldConfidence('csv')).toBe(0.85);
        expect(engine.calculateFieldConfidence('unknown')).toBe(0.5);
    });

    test('applies agreement and ambiguity modifiers', () => {
        expect(engine.calculateFieldConfidence('csv', true, false)).toBe(0.90);
        expect(engine.calculateFieldConfidence('resume', false, true)).toBe(0.75);
    });

    test('clamps values correctly', () => {
        // 0.95 + 0.05 = 1.0
        expect(engine.calculateFieldConfidence('resume', true, false)).toBe(1.0);
    });

    test('calculates overall confidence', () => {
        expect(engine.calculateOverallConfidence([0.9, 0.8, 1.0])).toBeCloseTo(0.9, 2);
    });
});
