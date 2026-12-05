import { describe, expect, it } from 'vitest';
import { i18n } from '../i18n';
import { formatExperienceDuration } from './formatExperienceDuration';

const tEnglish = i18n.getFixedT('en');
const tVietnamese = i18n.getFixedT('vi');

describe('formatExperienceDuration', () => {
  it('shows years and months in English with plural forms', () => {
    expect(formatExperienceDuration({ years: 4, months: 11 }, tEnglish)).toBe('4 years 11 months');
    expect(formatExperienceDuration({ years: 1, months: 1 }, tEnglish)).toBe('1 year 1 month');
  });

  it('shows years and months in Vietnamese', () => {
    expect(formatExperienceDuration({ years: 4, months: 11 }, tVietnamese)).toBe('4 năm 11 tháng');
    expect(formatExperienceDuration({ years: 1, months: 1 }, tVietnamese)).toBe('1 năm 1 tháng');
  });

  it('leaves out a zero part', () => {
    expect(formatExperienceDuration({ years: 5, months: 0 }, tEnglish)).toBe('5 years');
    expect(formatExperienceDuration({ years: 0, months: 7 }, tVietnamese)).toBe('7 tháng');
  });

  it('shows "0 months" for a duration that has just started', () => {
    expect(formatExperienceDuration({ years: 0, months: 0 }, tEnglish)).toBe('0 months');
  });
});
