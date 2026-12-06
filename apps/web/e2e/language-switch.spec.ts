import { expect, test, type Page } from '@playwright/test';
import type { Language } from '../src/i18n/languages';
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

  await languageGroup.getByRole('button', { name: 'Tiếng Việt' }).click();
  await expectDocumentIn(page, 'vi');

  // The group is named in the current language.
  await page
    .getByRole('banner')
    .getByRole('group', { name: LOCALES.vi.languageSwitcher.label })
    .getByRole('button', { name: 'English' })
    .click();
  await expectDocumentIn(page, 'en');
});
