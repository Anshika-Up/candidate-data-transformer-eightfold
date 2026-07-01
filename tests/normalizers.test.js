import { normalizePhone } from '../src/normalizers/PhoneNormalizer.js';
import { normalizeDate } from '../src/normalizers/DateNormalizer.js';
import { normalizeSkills } from '../src/normalizers/SkillNormalizer.js';
import { normalizeEmails } from '../src/normalizers/EmailNormalizer.js';
import { normalizeCountry } from '../src/normalizers/CountryNormalizer.js';

describe('Normalizers', () => {
    test('PhoneNormalizer formats E.164 and adds country code', () => {
        expect(normalizePhone('123-456-7890')).toBe('+911234567890');
        expect(normalizePhone('+1 (555) 123-4567')).toBe('+15551234567');
        expect(normalizePhone('invalid')).toBe(null);
    });

    test('DateNormalizer returns YYYY-MM', () => {
        expect(normalizeDate('January 2022')).toBe('2022-01');
        expect(normalizeDate('2020-05-10')).toBe('2020-05');
        expect(normalizeDate('Not a date')).toBe(null);
    });

    test('SkillNormalizer deduplicates and aliases', () => {
        expect(normalizeSkills(['reactjs', 'React', 'NodeJS', 'unknown']))
            .toEqual(['React', 'Node.js', 'unknown']);
    });

    test('EmailNormalizer lowercases and deduplicates', () => {
        expect(normalizeEmails([' Test@Email.com ', 'test@email.com', 'OTHER@email.com']))
            .toEqual(['test@email.com', 'other@email.com']);
    });

    test('CountryNormalizer maps common names', () => {
        expect(normalizeCountry('USA')).toBe('US');
        expect(normalizeCountry(' india ')).toBe('IN');
        expect(normalizeCountry('Germany')).toBe('Germany');
    });
});
