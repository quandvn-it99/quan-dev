import { expect, test } from '@playwright/test';
import { LOCALES, openHomePage } from './homePage';

test('pause button stops the tech strip and starts it again', async ({ page }) => {
  await openHomePage(page);

  const pauseButton = page.getByRole('button', { name: LOCALES.en.skills.pauseMarquee });
  // The moving track wraps the list read by screen readers (src/features/skills/TechMarquee.tsx).
  const track = page.getByRole('list', { name: LOCALES.en.skills.techStackLabel }).locator('..');

  function playState() {
    return track.evaluate((element) => getComputedStyle(element).animationPlayState);
  }

  await expect.poll(playState).toBe('running');

  await pauseButton.click();
  await expect(pauseButton).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(playState).toBe('paused');

  // Second click while the pointer is still on the button: the strip must run again.
  await pauseButton.click();
  await expect(pauseButton).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(playState).toBe('running');
});
