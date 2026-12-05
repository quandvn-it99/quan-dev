import { describe, expect, it } from 'vitest';
import type { ExperienceItem } from '../content/profileTypes';
import { getExperienceDuration } from './getExperienceDuration';

function createJob(id: string, startDate: string): ExperienceItem {
  return {
    id,
    role: 'Role',
    organization: 'Organization',
    location: null,
    startDate,
    endDate: null,
    highlights: [],
  };
}

describe('getExperienceDuration', () => {
  it('counts years and months from the earliest start date', () => {
    const experience = [createJob('freelance', '2024-01'), createJob('fpt-software', '2022-01')];

    expect(getExperienceDuration(experience, new Date(2026, 11, 5))).toEqual({
      years: 4,
      months: 11,
    });
    expect(getExperienceDuration(experience, new Date(2027, 0, 1))).toEqual({
      years: 5,
      months: 0,
    });
  });

  it('counts a month once the calendar month has started', () => {
    expect(getExperienceDuration([createJob('a', '2022-06')], new Date(2023, 4, 31))).toEqual({
      years: 0,
      months: 11,
    });
    expect(getExperienceDuration([createJob('a', '2022-06')], new Date(2023, 5, 1))).toEqual({
      years: 1,
      months: 0,
    });
  });

  it('never returns a negative duration for a future start date', () => {
    expect(getExperienceDuration([createJob('a', '2030-01')], new Date(2026, 11, 5))).toEqual({
      years: 0,
      months: 0,
    });
  });

  it('ignores placeholders and returns null when no real date exists', () => {
    expect(getExperienceDuration([createJob('a', '[YYYY-MM]')], new Date(2026, 11, 5))).toBeNull();
    expect(
      getExperienceDuration(
        [createJob('a', '[YYYY-MM]'), createJob('b', '2025-01')],
        new Date(2026, 11, 5),
      ),
    ).toEqual({ years: 1, months: 11 });
  });
});
