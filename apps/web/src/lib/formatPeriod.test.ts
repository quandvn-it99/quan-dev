import { describe, expect, it } from 'vitest';
import { formatPeriod, formatYearMonth } from './formatPeriod';

describe('formatYearMonth', () => {
  it('formats "YYYY-MM" as MM/YYYY', () => {
    expect(formatYearMonth('2024-03')).toBe('03/2024');
  });

  it('returns placeholders and other values unchanged', () => {
    expect(formatYearMonth('[YYYY-MM]')).toBe('[YYYY-MM]');
    expect(formatYearMonth('2024-13')).toBe('2024-13');
  });
});

describe('formatPeriod', () => {
  it('shows the translated label for an ongoing period', () => {
    expect(formatPeriod('2024-03', null, 'Hiện tại')).toBe('03/2024 — Hiện tại');
  });

  it('shows both dates for a finished period', () => {
    expect(formatPeriod('2021-09', '2023-12', 'Present')).toBe('09/2021 — 12/2023');
  });
});
