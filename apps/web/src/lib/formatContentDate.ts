import { parseYearMonth } from './parseYearMonth';

// Content dates are data (see src/content/profileTypes.ts): "YYYY-MM" for jobs, "YYYY" for education.
// This turns one of them into what the page shows plus the machine-readable value for <time dateTime>.

const YEAR_PATTERN = /^\d{4}$/;

export type ContentDate = {
  /** What the visitor reads: "03/2024", "2018", or the value unchanged when it is not a date. */
  text: string;
  /** Valid HTML date string ("2024-03", "2018"), or null when the value is not a date (e.g. a placeholder). */
  dateTime: string | null;
};

/**
 * "2024-03" -> { text: "03/2024", dateTime: "2024-03" }; "2018" -> { text: "2018", dateTime: "2018" }.
 * Anything else (e.g. a "[YYYY-MM]" placeholder) -> shown unchanged, with no dateTime.
 */
export function formatContentDate(value: string): ContentDate {
  const yearMonth = parseYearMonth(value);
  if (yearMonth !== null) {
    return {
      text: `${String(yearMonth.month).padStart(2, '0')}/${String(yearMonth.year)}`,
      dateTime: value,
    };
  }

  if (YEAR_PATTERN.test(value)) {
    return { text: value, dateTime: value };
  }

  return { text: value, dateTime: null };
}
