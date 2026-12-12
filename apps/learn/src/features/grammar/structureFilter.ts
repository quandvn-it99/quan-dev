import type { StructureForm, StructurePattern } from '../../content/contentTypes';

/** Value of the "type" filter: one form, or every form. */
export const ALL_FORMS = 'all';
export type StructureFormFilter = StructureForm | typeof ALL_FORMS;

export type StructureFilter = {
  /** Text typed in the search box; blank matches every pattern. */
  query: string;
  form: StructureFormFilter;
};

/**
 * Lower case without Vietnamese accents, so "giới từ", "Gioi tu" and "GIỚI TỪ" all match each other.
 * NFD splits "ớ" into "o" + combining marks, which the regex removes; "đ" is its own letter and is mapped by hand.
 */
export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim();
}

/** Every text of a pattern the search box looks in: the word, the pattern, the example and the Vietnamese note. */
function getSearchableText(pattern: StructurePattern): string {
  return normalizeSearchText(
    [pattern.trigger, pattern.pattern, pattern.example.en, pattern.example.vi, pattern.noteVi].join(
      ' ',
    ),
  );
}

/**
 * Patterns that match both the search text and the selected form, in their original order (a pure function, like a
 * LINQ `Where` over an in-memory list: nothing is fetched).
 */
export function filterStructurePatterns(
  patterns: readonly StructurePattern[],
  { query, form }: StructureFilter,
): StructurePattern[] {
  const normalizedQuery = normalizeSearchText(query);

  return patterns.filter(
    (pattern) =>
      (form === ALL_FORMS || pattern.form === form) &&
      (normalizedQuery === '' || getSearchableText(pattern).includes(normalizedQuery)),
  );
}
