import { describe, expect, it } from 'vitest';
import { i18n } from '.';
import en from './locales/en.json';
import vi from './locales/vi.json';

// Flattens nested JSON into dotted keys: { a: { b: 'x' } } -> [['a.b', 'x']].
function flattenEntries(value: unknown, prefix = ''): [string, unknown][] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return [[prefix, value]];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    flattenEntries(child, prefix === '' ? key : `${prefix}.${key}`),
  );
}

function getSortedKeys(locale: unknown): string[] {
  return flattenEntries(locale)
    .map(([key]) => key)
    .sort();
}

describe('locale files', () => {
  it('have exactly the same keys in en.json and vi.json', () => {
    expect(getSortedKeys(vi)).toEqual(getSortedKeys(en));
  });

  it.each([
    ['en', en],
    ['vi', vi],
  ])('%s.json has only non-empty string values', (_language, locale) => {
    for (const [key, value] of flattenEntries(locale)) {
      expect(typeof value, key).toBe('string');
      expect(value, key).not.toBe('');
    }
  });

  it('rejects unknown translation keys at compile time', () => {
    // @ts-expect-error -- 'missing.key' is not in en.json; if this stops erroring, typed keys are broken
    const translated = i18n.t('missing.key');

    expect(translated).toBe('missing.key');
  });
});
