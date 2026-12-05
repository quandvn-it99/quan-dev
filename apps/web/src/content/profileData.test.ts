import { describe, expect, it } from 'vitest';
import { parseYearMonth } from '../lib/parseYearMonth';
import en from './data/profile.en.json';
import vi from './data/profile.vi.json';
import type { ProfileResponse } from './profileTypes';

// Both files are also checked against ProfileResponse at compile time (src/content/profileApi.ts).
const PROFILES: Record<string, ProfileResponse> = { en, vi };

const YEAR = /^\d{4}$/;
// Data not provided yet, e.g. "[YYYY-MM]" (see "Còn treo" in docs/HANDOFF.md). Allowed in every date field.
const PLACEHOLDER = /^\[.+\]$/;

function isYearMonthOrPlaceholder(value: string): boolean {
  return parseYearMonth(value) !== null || PLACEHOLDER.test(value);
}

function isYearOrPlaceholder(value: string): boolean {
  return YEAR.test(value) || PLACEHOLDER.test(value);
}

// "YYYY-MM" and "YYYY" sort correctly as plain strings, so a string comparison is enough.
// Only checked when both ends are real dates (null = ongoing, placeholders = unknown).
function expectEndNotBeforeStart(
  label: string,
  start: string,
  end: string | null,
  isRealDate: (value: string) => boolean,
): void {
  if (end !== null && isRealDate(start) && isRealDate(end)) {
    expect(end >= start, `${label}: ${start} → ${end}`).toBe(true);
  }
}

// Replaces every leaf with its type, keeping keys (sorted) and array lengths: two files with the
// same structure produce the same shape, whatever the translated text says.
function shapeOf(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(shapeOf);
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, child]) => [key, shapeOf(child)]),
    );
  }
  return value === null ? 'null' : typeof value;
}

// Fields that must not change between languages: ids, dates, codes, links, tech names.
function languageNeutralFields(profile: ProfileResponse) {
  return {
    techStack: profile.techStack,
    skillIds: profile.skills.map((skill) => skill.id),
    experience: profile.experience.map(({ id, startDate, endDate }) => ({
      id,
      startDate,
      endDate,
    })),
    education: profile.education.map(({ id, startYear, endYear }) => ({ id, startYear, endYear })),
    languageCodes: profile.languages.map((language) => language.code),
    projects: profile.projects.map(({ id, techStack, url, imageUrl }) => ({
      id,
      techStack,
      url,
      imageUrl,
    })),
    // name may be translated; code (e.g. "CCA-F") never is.
    certifications: profile.certifications.map(({ id, code, earnedDate, credentialUrl }) => ({
      id,
      code,
      earnedDate,
      credentialUrl,
    })),
    avatarUrl: profile.hero.avatarUrl,
    cvUrl: profile.hero.cvUrl,
    floatingTags: profile.hero.floatingTags,
    isOpenToWork: profile.hero.isOpenToWork,
    contact: profile.contact,
  };
}

// Vietnamese phone numbers: +84… or 0 followed by 9 digits, with optional spaces, dots or dashes.
const PHONE_NUMBER = /(\+84|\b0)([\s.-]?\d){9}\b/;

describe('profile content files', () => {
  it('have the same structure in English and Vietnamese', () => {
    expect(shapeOf(vi)).toEqual(shapeOf(en));
  });

  it('share every language-neutral value', () => {
    expect(languageNeutralFields(vi)).toEqual(languageNeutralFields(en));
  });

  it.each(Object.entries(PROFILES))('stores dates as data in %s', (_language, profile) => {
    for (const job of profile.experience) {
      expect(isYearMonthOrPlaceholder(job.startDate), `${job.id} startDate`).toBe(true);
      if (job.endDate !== null) {
        expect(isYearMonthOrPlaceholder(job.endDate), `${job.id} endDate`).toBe(true);
      }
    }
    for (const school of profile.education) {
      expect(isYearOrPlaceholder(school.startYear), `${school.id} startYear`).toBe(true);
      if (school.endYear !== null) {
        expect(isYearOrPlaceholder(school.endYear), `${school.id} endYear`).toBe(true);
      }
    }
    for (const certification of profile.certifications) {
      if (certification.earnedDate !== null) {
        expect(isYearMonthOrPlaceholder(certification.earnedDate), certification.id).toBe(true);
      }
    }
  });

  it.each(Object.entries(PROFILES))(
    'never ends a period before it starts in %s',
    (_language, profile) => {
      const isRealYearMonth = (value: string) => parseYearMonth(value) !== null;
      const isRealYear = (value: string) => YEAR.test(value);

      for (const job of profile.experience) {
        expectEndNotBeforeStart(job.id, job.startDate, job.endDate, isRealYearMonth);
      }
      for (const school of profile.education) {
        expectEndNotBeforeStart(school.id, school.startYear, school.endYear, isRealYear);
      }
    },
  );

  it.each(Object.entries(PROFILES))('never contains a phone number in %s', (_language, profile) => {
    // The site and the repository are public.
    expect('0905 123 456', 'the pattern itself').toMatch(PHONE_NUMBER);
    expect(JSON.stringify(profile)).not.toMatch(PHONE_NUMBER);
  });

  it.each(Object.entries(PROFILES))(
    'has exactly 2 floating tags for the hero in %s',
    (_language, profile) => {
      // The avatar has 2 slots for them (HeroAvatar.tsx); a 3rd label would never be shown.
      expect(profile.hero.floatingTags).toHaveLength(2);
    },
  );

  it.each(Object.entries(PROFILES))('has valid contact links in %s', (_language, profile) => {
    const { email, ...links } = profile.contact;

    expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    for (const [name, url] of Object.entries(links)) {
      expect(new URL(url).protocol, name).toBe('https:');
    }
  });

  it.each(Object.entries(PROFILES))(
    'has valid project links and screenshot paths in %s',
    (_language, profile) => {
      for (const project of profile.projects) {
        if (project.url !== null) {
          expect(new URL(project.url).protocol, `${project.id} url`).toBe('https:');
        }
        // Screenshots follow one convention (see ProjectItem.imageUrl): 1280×720 WebP named after the project id.
        if (project.imageUrl !== null) {
          expect(project.imageUrl, `${project.id} imageUrl`).toBe(
            `/images/projects/${project.id}.webp`,
          );
        }
      }
    },
  );

  it.each(Object.entries(PROFILES))(
    'has valid certification verification links in %s',
    (_language, profile) => {
      for (const certification of profile.certifications) {
        if (certification.credentialUrl !== null) {
          expect(
            new URL(certification.credentialUrl).protocol,
            `${certification.id} credentialUrl`,
          ).toBe('https:');
        }
      }
    },
  );

  it.each(Object.entries(PROFILES))('uses unique ids in %s', (_language, profile) => {
    for (const items of [
      profile.skills,
      profile.experience,
      profile.education,
      profile.projects,
      profile.certifications,
    ]) {
      const ids = items.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});
