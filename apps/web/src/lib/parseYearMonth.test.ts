import { describe, expect, it } from 'vitest';
import { parseYearMonth } from './parseYearMonth';

describe('parseYearMonth', () => {
  it('reads a "YYYY-MM" value', () => {
    expect(parseYearMonth('2024-03')).toEqual({ year: 2024, month: 3 });
    expect(parseYearMonth('2022-12')).toEqual({ year: 2022, month: 12 });
  });

  it.each(['[YYYY-MM]', '2024-13', '2024-00', '2024-3', '2024', '03/2024', ''])(
    'returns null for %j',
    (value) => {
      expect(parseYearMonth(value)).toBeNull();
    },
  );
});
