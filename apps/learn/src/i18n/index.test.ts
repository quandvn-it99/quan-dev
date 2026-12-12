import { describe, expect, it } from 'vitest';
import { changeLanguage, i18n } from '.';
import { LANGUAGE_STORAGE_KEY } from './languages';
import en from './locales/en.json';
import vi from './locales/vi.json';

describe('i18n', () => {
  it('starts in English with <html lang="en">', () => {
    expect(i18n.resolvedLanguage).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('updates <html lang> and saves the choice when the language changes', async () => {
    await changeLanguage('vi');

    expect(i18n.resolvedLanguage).toBe('vi');
    expect(document.documentElement.lang).toBe('vi');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('vi');
  });

  it('translates with the active language', async () => {
    expect(i18n.t('languageSwitcher.label')).toBe('Language');

    await changeLanguage('vi');

    expect(i18n.t('languageSwitcher.label')).toBe('Ngôn ngữ');
  });
});

describe('document title', () => {
  it('starts with the English title', () => {
    expect(document.title).toBe(en.meta.title);
  });

  it('follows the language the visitor picks', async () => {
    expect(vi.meta.title).not.toBe(en.meta.title);

    await changeLanguage('vi');

    expect(document.title).toBe(vi.meta.title);

    await changeLanguage('en');

    expect(document.title).toBe(en.meta.title);
  });
});
