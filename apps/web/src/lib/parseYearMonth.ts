// Content dates are stored as "YYYY-MM" (see src/content/profileTypes.ts). One parser for every place that
// reads them, so the format rule lives in a single spot.

const YEAR_MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

export type YearMonth = {
  year: number;
  /** 1–12 */
  month: number;
};

/** "2024-03" -> { year: 2024, month: 3 }; anything else (e.g. a "[YYYY-MM]" placeholder) -> null. */
export function parseYearMonth(value: string): YearMonth | null {
  const [, year, month] = YEAR_MONTH_PATTERN.exec(value) ?? [];
  if (year === undefined || month === undefined) {
    return null;
  }
  return { year: Number(year), month: Number(month) };
}
