import { describe, expect, it, vi } from 'vitest';
import { getInitialLanguage, isLanguage, LANGUAGE_STORAGE_KEY } from './languages';

describe('isLanguage', () => {
  it.each(['en', 'vi'])('accepts supported language %s', (value) => {
    expect(isLanguage(value)).toBe(true);
  });

  it.each(['fr', 'en-US', 'EN', '', null, 42])('rejects %s', (value) => {
    expect(isLanguage(value)).toBe(false);
  });
});

describe('getInitialLanguage', () => {
  it('defaults to English when nothing is saved', () => {
    expect(getInitialLanguage()).toBe('en');
  });

  it('uses the saved language', () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'vi');

    expect(getInitialLanguage()).toBe('vi');
  });

  it('ignores an unsupported saved value', () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr');

    expect(getInitialLanguage()).toBe('en');
  });

  it('falls back to English when localStorage throws', () => {
    // Restored automatically after the test (restoreMocks in vite.config.ts).
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });

    expect(getInitialLanguage()).toBe('en');
  });
});
