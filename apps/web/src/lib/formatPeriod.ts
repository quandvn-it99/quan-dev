import { parseYearMonth } from './parseYearMonth';

// Content dates are data ("YYYY-MM", see src/content/profileTypes.ts); this turns them into display text.
// Words such as "Present" come from i18n and are passed in, so this file stays free of translations.

/** "2024-03" -> "03/2024". Anything else (e.g. a "[YYYY-MM]" placeholder) is returned unchanged. */
export function formatYearMonth(value: string): string {
  const yearMonth = parseYearMonth(value);
  if (yearMonth === null) {
    return value;
  }
  return `${String(yearMonth.month).padStart(2, '0')}/${String(yearMonth.year)}`;
}

/** "03/2024 — Present"; endDate null means ongoing and shows presentLabel (pass t('period.present')). */
export function formatPeriod(
  startDate: string,
  endDate: string | null,
  presentLabel: string,
): string {
  const end = endDate === null ? presentLabel : formatYearMonth(endDate);
  return `${formatYearMonth(startDate)} — ${end}`;
}
