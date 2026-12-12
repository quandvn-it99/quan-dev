import { describe, expect, it } from 'vitest';
import type { StructurePattern } from '../../content/contentTypes';
import { TEST_PATTERNS } from './grammarTestData';
import { ALL_FORMS, filterStructurePatterns, normalizeSearchText } from './structureFilter';

const PATTERNS = TEST_PATTERNS;

function getIds(patterns: readonly StructurePattern[]): string[] {
  return patterns.map((pattern) => pattern.id);
}

describe('normalizeSearchText', () => {
  it.each([
    ['  Enjoy ', 'enjoy'],
    ['GIỚI TỪ', 'gioi tu'],
    ['Đọc', 'doc'],
    ['đi', 'di'],
  ])('turns %j into %j', (input, expected) => {
    expect(normalizeSearchText(input)).toBe(expected);
  });
});

describe('filterStructurePatterns', () => {
  it('keeps every pattern, in order, when the search is blank and the type is "all"', () => {
    expect(getIds(filterStructurePatterns(PATTERNS, { query: '   ', form: ALL_FORMS }))).toEqual(
      getIds(PATTERNS),
    );
  });

  it.each([
    ['the trigger word', 'want', ['tov-want']],
    ['the pattern', 'to v', ['tov-want']],
    ['the English example', 'drawing', ['prep-good-at']],
    ['the Vietnamese example, without accents', 'doc sach', ['ving-enjoy']],
    ['the Vietnamese note, in capitals', 'GIỚI TỪ', ['prep-good-at']],
    ['text shared by several patterns', 'v-ing', ['ving-enjoy', 'prep-good-at']],
  ])('finds patterns by %s', (_field, query, expectedIds) => {
    expect(getIds(filterStructurePatterns(PATTERNS, { query, form: ALL_FORMS }))).toEqual(
      expectedIds,
    );
  });

  it('keeps only the selected type', () => {
    expect(getIds(filterStructurePatterns(PATTERNS, { query: '', form: 'preposition' }))).toEqual([
      'prep-good-at',
    ]);
  });

  it('needs both the search text and the type to match', () => {
    expect(getIds(filterStructurePatterns(PATTERNS, { query: 'v-ing', form: 'verb-ing' }))).toEqual(
      ['ving-enjoy'],
    );
    expect(filterStructurePatterns(PATTERNS, { query: 'want', form: 'verb-ing' })).toEqual([]);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterStructurePatterns(PATTERNS, { query: 'xyz', form: ALL_FORMS })).toEqual([]);
  });
});
