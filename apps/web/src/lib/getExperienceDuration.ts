import type { ExperienceItem } from '../content/profileTypes';
import { parseYearMonth } from './parseYearMonth';

export type ExperienceDuration = {
  years: number;
  /** 0–11 */
  months: number;
};

/**
 * Whole years and months since the earliest experience start date (today: FPT Software, 2022-01),
 * so the value grows by itself and is never written in the content. A start "YYYY-MM" counts from the
 * first day of that month. Returns null when no start date is a real "YYYY-MM" value yet
 * (e.g. only "[YYYY-MM]" placeholders). Display text: lib/formatExperienceDuration.ts.
 */
export function getExperienceDuration(
  experience: readonly ExperienceItem[],
  today: Date = new Date(),
): ExperienceDuration | null {
  const startMonths = experience.flatMap((item) => {
    const start = parseYearMonth(item.startDate);
    return start === null ? [] : [start.year * 12 + start.month - 1];
  });

  if (startMonths.length === 0) {
    return null;
  }

  const currentMonth = today.getFullYear() * 12 + today.getMonth();
  const totalMonths = Math.max(0, currentMonth - Math.min(...startMonths));
  return { years: Math.floor(totalMonths / 12), months: totalMonths % 12 };
}
