import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { SUPPORTED_LANGUAGES } from '../src/i18n/languages';
import { openHomePage } from './homePage';

/** WCAG 2.1 level A and AA rules (axe tags). */
const WCAG_21_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Impacts that fail the test; minor and moderate are reported as warnings (docs/DECISIONS.md, task 14). */
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);

// Reduced motion: content below the fold is shown at once. With motion it waits at opacity 0.001 until scrolled
// into view, and axe would measure the contrast of that almost invisible text.
test.use({ reducedMotion: 'reduce' });

test('has no serious or critical WCAG 2.1 AA violation in EN and VI', async ({ context }) => {
  for (const language of SUPPORTED_LANGUAGES) {
    await test.step(language, async () => {
      // One page per language, so the stored language of one never leaks into the other.
      const page = await context.newPage();
      await openHomePage(page, language);

      const results = await new AxeBuilder({ page }).withTags(WCAG_21_AA_TAGS).analyze();
      await test.info().attach(`axe-${language}.json`, {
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
          description: `[${language}] ${summary.impact} ${summary.rule}: ${summary.targets.join(', ')}`,
        });
      }

      expect(summaries.filter(({ impact }) => BLOCKING_IMPACTS.has(impact))).toEqual([]);
      await page.close();
    });
  }
});
