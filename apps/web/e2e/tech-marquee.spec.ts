import { expect, test, type Page } from '@playwright/test';
import { LOCALES, openHomePage } from './homePage';

/** The moving track wraps the list read by screen readers (src/features/skills/TechMarquee.tsx). */
function getTrack(page: Page) {
  return page.getByRole('list', { name: LOCALES.en.skills.techStackLabel }).locator('..');
}

function getPlayState(page: Page) {
  return getTrack(page).evaluate((element) => getComputedStyle(element).animationPlayState);
}

test('pause button stops the tech strip and starts it again', async ({ page }) => {
  await openHomePage(page);
  const pauseButton = page.getByRole('button', { name: LOCALES.en.skills.pauseMarquee });

  await expect.poll(() => getPlayState(page)).toBe('running');

  await pauseButton.click();
  await expect(pauseButton).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => getPlayState(page)).toBe('paused');

  // Second click while the pointer is still on the button: the strip must run again.
  await pauseButton.click();
  await expect(pauseButton).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => getPlayState(page)).toBe('running');
});

// Hover pausing is CSS only (motion-safe:hover: on the track): jsdom does not apply Tailwind, so only a real browser
// can check it.
test('pointer over the moving names pauses the strip, leaving it resumes', async ({ page }) => {
  await openHomePage(page);
  const pauseButton = page.getByRole('button', { name: LOCALES.en.skills.pauseMarquee });

  // locator.hover() waits for the element to stop moving, which the track never does: move the real mouse
  // instead, onto the left part of the strip (the pause button covers its right end), level with the button.
  await pauseButton.scrollIntoViewIfNeeded();
  const buttonBox = await pauseButton.boundingBox();
  expect(buttonBox).not.toBeNull();
  const stripCenterY = (buttonBox?.y ?? 0) + (buttonBox?.height ?? 0) / 2;

  await expect.poll(() => getPlayState(page)).toBe('running');

  await page.mouse.move(100, stripCenterY);
  await expect.poll(() => getPlayState(page)).toBe('paused');

  await page.mouse.move(0, 0);
  await expect.poll(() => getPlayState(page)).toBe('running');
});
