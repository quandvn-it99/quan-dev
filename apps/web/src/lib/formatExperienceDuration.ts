import type { TFunction } from 'i18next';
import type { ExperienceDuration } from './getExperienceDuration';

/**
 * { years: 4, months: 11 } -> "4 years 11 months" / "4 năm 11 tháng".
 * A zero part is left out ("5 years", "11 months"); a zero duration shows "0 months".
 * Words and plural forms come from i18n (`experienceDuration.*`), so pass the `t` of the current language.
 */
export function formatExperienceDuration(
  { years, months }: ExperienceDuration,
  t: TFunction,
): string {
  const parts: string[] = [];
  if (years > 0) {
    parts.push(t('experienceDuration.years', { count: years }));
  }
  if (months > 0 || years === 0) {
    parts.push(t('experienceDuration.months', { count: months }));
  }
  return parts.join(' ');
}
