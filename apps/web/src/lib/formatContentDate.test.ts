import { describe, expect, it } from 'vitest';
import { formatContentDate } from './formatContentDate';

describe('formatContentDate', () => {
  it('shows "YYYY-MM" as MM/YYYY and keeps the value as dateTime', () => {
    expect(formatContentDate('2024-03')).toEqual({ text: '03/2024', dateTime: '2024-03' });
  });

  it('shows a "YYYY" year as is, with the year as dateTime', () => {
    expect(formatContentDate('2018')).toEqual({ text: '2018', dateTime: '2018' });
  });

  it('returns a placeholder unchanged, without dateTime', () => {
    expect(formatContentDate('[YYYY-MM]')).toEqual({ text: '[YYYY-MM]', dateTime: null });
  });

  it('treats an invalid month or year as text, without dateTime', () => {
    expect(formatContentDate('2024-13')).toEqual({ text: '2024-13', dateTime: null });
    expect(formatContentDate('24')).toEqual({ text: '24', dateTime: null });
  });
});
