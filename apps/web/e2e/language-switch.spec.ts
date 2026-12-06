import { expect, test, type Page } from '@playwright/test';
import { LANGUAGE_NAMES, type Language } from '../src/i18n/languages';
import { LOCALES, openHomePage } from './homePage';

async function expectDocumentIn(page: Page, language: Language) {
  const { meta } = LOCALES[language];

  await expect(page.locator('html')).toHaveAttribute('lang', language);
  await expect(page).toHaveTitle(meta.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    meta.description,
  );
}

test('switching EN ↔ VI changes lang, title and meta description', async ({ page }) => {
  await openHomePage(page);
  const languageGroup = page
    .getByRole('banner')
    .getByRole('group', { name: LOCALES.en.languageSwitcher.label });

  await expectDocumentIn(page, 'en');

  // Button names are "VI (Tiếng Việt)" / "EN (English)": the language name is matched as part of the name.
  await languageGroup.getByRole('button', { name: LANGUAGE_NAMES.vi }).click();
  await expectDocumentIn(page, 'vi');

  // The group is named in the current language.
  await page
    .getByRole('banner')
    .getByRole('group', { name: LOCALES.vi.languageSwitcher.label })
    .getByRole('button', { name: LANGUAGE_NAMES.en })
    .click();
  await expectDocumentIn(page, 'en');
});
