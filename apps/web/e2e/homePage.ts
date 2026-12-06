import { expect, type Page } from '@playwright/test';
import enProfile from '../src/content/data/profile.en.json' with { type: 'json' };
import viProfile from '../src/content/data/profile.vi.json' with { type: 'json' };
import { LANGUAGE_STORAGE_KEY, type Language } from '../src/i18n/languages';
import en from '../src/i18n/locales/en.json' with { type: 'json' };
import vi from '../src/i18n/locales/vi.json' with { type: 'json' };

/** UI text per language, read from the app's own locale files so the tests follow copy changes. */
export const LOCALES = { en, vi } as const satisfies Record<Language, typeof en>;

const PROFILES = { en: enProfile, vi: viProfile } as const;

/**
 * Opens the page and waits until the profile has loaded (every section shares one load, see ProfileProvider).
 * The hero <h1> shows the greeting while loading too (skeleton), but the name only once the profile is there.
 *
 * `language` is stored in localStorage before the app starts, like a returning visitor who picked it earlier.
 */
export async function openHomePage(page: Page, language?: Language): Promise<void> {
  if (language !== undefined) {
    await page.addInitScript(
      ([storageKey, storedLanguage]) => {
        window.localStorage.setItem(storageKey, storedLanguage);
      },
      [LANGUAGE_STORAGE_KEY, language] as const,
    );
  }

  await page.goto('/');

  const heroName = PROFILES[language ?? 'en'].hero.displayName;
  await expect(page.getByRole('heading', { level: 1 })).toContainText(heroName);
}
