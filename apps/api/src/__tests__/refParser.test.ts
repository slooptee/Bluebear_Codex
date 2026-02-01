import { describe, it, expect } from 'vitest';
import { parseVerseRef, formatVerseRef, isValidVerseRef } from '@bluebear-codex/shared';

describe('Verse Reference Parsing', () => {
    describe('parseVerseRef', () => {
        it('parses valid reference GEN.1.1', () => {
            const result = parseVerseRef('GEN.1.1');
            expect(result).toEqual({ book: 'GEN', chapter: 1, verse: 1 });
        });

        it('parses lowercase reference gen.1.1', () => {
            const result = parseVerseRef('gen.1.1');
            expect(result).toEqual({ book: 'GEN', chapter: 1, verse: 1 });
        });

        it('parses reference with double-digit chapter and verse', () => {
            const result = parseVerseRef('PSA.119.105');
            expect(result).toEqual({ book: 'PSA', chapter: 119, verse: 105 });
        });

        it('parses 2-letter book abbreviation', () => {
            const result = parseVerseRef('1CO.13.4');
            expect(result).toEqual({ book: '1CO', chapter: 13, verse: 4 });
        });

        it('returns null for invalid format - missing parts', () => {
            expect(parseVerseRef('GEN.1')).toBeNull();
            expect(parseVerseRef('GEN')).toBeNull();
            expect(parseVerseRef('')).toBeNull();
        });

        it('returns null for invalid format - wrong separator', () => {
            expect(parseVerseRef('GEN:1:1')).toBeNull();
            expect(parseVerseRef('GEN 1 1')).toBeNull();
        });

        it('returns null for non-numeric chapter/verse', () => {
            expect(parseVerseRef('GEN.a.1')).toBeNull();
            expect(parseVerseRef('GEN.1.b')).toBeNull();
        });
    });

    describe('formatVerseRef', () => {
        it('formats reference correctly', () => {
            expect(formatVerseRef({ book: 'GEN', chapter: 1, verse: 1 })).toBe('GEN.1.1');
        });

        it('formats reference with large numbers', () => {
            expect(formatVerseRef({ book: 'PSA', chapter: 119, verse: 176 })).toBe('PSA.119.176');
        });
    });

    describe('isValidVerseRef', () => {
        it('returns true for valid references', () => {
            expect(isValidVerseRef('GEN.1.1')).toBe(true);
            expect(isValidVerseRef('REV.22.21')).toBe(true);
            expect(isValidVerseRef('1jn.1.1')).toBe(true);
        });

        it('returns false for invalid references', () => {
            expect(isValidVerseRef('GENESIS.1.1')).toBe(false);
            expect(isValidVerseRef('GEN:1:1')).toBe(false);
            expect(isValidVerseRef('')).toBe(false);
        });
    });
});
