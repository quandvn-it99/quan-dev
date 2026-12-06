import { expect, test } from '@playwright/test';
import { NAV_ITEMS, SECTION_ID } from '../src/content/navigation';
import { LOCALES, openHomePage } from './homePage';

/** Section ids in the order App.tsx renders them. */
const SECTION_ORDER = [
  SECTION_ID.top,
  SECTION_ID.skills,
  SECTION_ID.experience,
  SECTION_ID.projects,
  SECTION_ID.certifications,
  SECTION_ID.contact,
];

test('loads with one h1, every section in order and no console error', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('pageerror', (error) => {
    errors.push(error.message);
  });

  await openHomePage(page);

  await expect(page.locator('h1')).toHaveCount(1);
  const sectionIds = await page
    .locator('main section')
    .evaluateAll((sections) => sections.map((section) => section.id));
  expect(sectionIds).toEqual(SECTION_ORDER);
  for (const sectionId of SECTION_ORDER) {
    await expect(page.locator(`#${sectionId}`)).toBeVisible();
  }

  // Lazy chunks (the other language, RevealMotion) may still be loading after the hero shows.
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});

test('header menu scrolls each section to just below the header', async ({ page }) => {
  await openHomePage(page);

  const header = page.getByRole('banner');
  const menu = header.getByRole('navigation', { name: LOCALES.en.nav.label });

  // html has scroll-padding-top: the gap a jump to an anchor leaves above its target (src/styles/index.css).
  const scrollPaddingTop = await page.evaluate(() =>
    Math.round(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)),
  );

  // The section links of the menu (the "Practice English" and "Contact" buttons beside them are not menu items).
  for (const { sectionId } of NAV_ITEMS) {
    const section = page.locator(`section#${sectionId}`);

    await menu.locator(`a[href="#${sectionId}"]`).click();

    await expect(page).toHaveURL(new RegExp(`#${sectionId}$`));
    // Smooth scrolling: the section top only reaches the scroll padding once the scroll has ended.
    await expect
      .poll(() => section.evaluate((element) => Math.round(element.getBoundingClientRect().top)))
      .toBe(scrollPaddingTop);

    const headerBottom = await header.evaluate((element) => element.getBoundingClientRect().bottom);
    expect(headerBottom).toBeLessThanOrEqual(scrollPaddingTop);
    await expect(section.getByRole('heading', { level: 2 })).toBeInViewport();
  }
});
