import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { SUPPORTED_LANGUAGES } from '../src/i18n/languages';
import { LOCALES, openHomePage } from './homePage';

/** WCAG 2.1 level A and AA rules (axe tags). */
const WCAG_21_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Impacts that fail the test; minor and moderate are reported as warnings (docs/DECISIONS.md, task 14). */
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);

/**
 * The tech strip: the element right after the hero in <main> (App.tsx). It has no id or landmark of its own, so
 * the test first checks that the pause button is inside it: a layout change then fails with a clear message.
 */
const TECH_STRIP_SELECTOR = '#top + div';

/**
 * Runs axe with the WCAG 2.1 AA rules, attaches the full result, turns minor/moderate violations into warning
 * annotations (HTML report) and fails on serious/critical ones.
 */
async function expectNoBlockingViolation(builder: AxeBuilder, scanName: string): Promise<void> {
  const results = await builder.withTags(WCAG_21_AA_TAGS).analyze();
  await test.info().attach(`axe-${scanName}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const summaries = results.violations.map((violation) => ({
    rule: violation.id,
    impact: violation.impact ?? 'unknown',
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }));

  for (const summary of summaries.filter(({ impact }) => !BLOCKING_IMPACTS.has(impact))) {
    test.info().annotations.push({
      type: 'warning',
      description: `[${scanName}] ${summary.impact} ${summary.rule}: ${summary.targets.join(', ')}`,
    });
  }

  expect(summaries.filter(({ impact }) => BLOCKING_IMPACTS.has(impact))).toEqual([]);
}

test.describe('whole page with reduced motion', () => {
  // Content below the fold is shown at once. With motion it waits at opacity 0.001 until scrolled into view, and
  // axe would measure the contrast of that almost invisible text.
  test.use({ reducedMotion: 'reduce' });

  // One test per language (like [Theory] + [InlineData] in xUnit): a failure in one never hides the other.
  for (const language of SUPPORTED_LANGUAGES) {
    test(`has no serious or critical WCAG 2.1 AA violation (${language})`, async ({ page }) => {
      await openHomePage(page, language);

      await expectNoBlockingViolation(new AxeBuilder({ page }), language);
    });
  }
});

test('moving tech strip and its pause button have no serious or critical violation', async ({
  page,
}) => {
  // Default motion: the pause button only exists while the strip moves (hidden with reduced motion).
  await openHomePage(page);
  await expect(
    page.locator(TECH_STRIP_SELECTOR).getByRole('button', { name: LOCALES.en.skills.pauseMarquee }),
  ).toBeVisible();

  await expectNoBlockingViolation(
    new AxeBuilder({ page }).include(TECH_STRIP_SELECTOR),
    'tech-strip',
  );
});
