// Content DTOs: the shape the Phase 3 API will return for GET /api/profile?lang=<en|vi> (JSON, camelCase).
// Today the same shape comes from src/content/data/profile.<lang>.json.
//
// Conventions (see .claude/rules/frontend.md):
// - Dates are data, not text: "YYYY-MM" (education: "YYYY"); formatting and words like "Present" live in the UI.
// - `null` only carries a business meaning, documented per field (e.g. endDate null = still working there).
// - Data not provided yet is a "[...]" placeholder string, shown as-is (Phase 1 DoD: none left before deploy).
// - Only string/number/boolean/null/array/object: JSON imports widen literals to `string`, so no string unions.

export type ProfileResponse = {
  hero: HeroContent;
  /** Short names for the scrolling tech strip, same in every language. */
  techStack: string[];
  skills: SkillGroup[];
  experience: ExperienceItem[];
  education: EducationItem[];
  languages: SpokenLanguage[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  contact: ContactInfo;
};

// Experience length ("4 years 11 months") is not stored: it is computed from experience start dates
// (lib/getExperienceDuration.ts) and worded by lib/formatExperienceDuration.ts.
export type HeroContent = {
  fullName: string;
  /** Part of the name highlighted in the hero heading. */
  displayName: string;
  headline: string;
  bio: string;
  location: string;
  isOpenToWork: boolean;
  /** Square 720×720 WebP; null = no photo yet, the UI shows the initials of displayName instead. */
  avatarUrl: string | null;
  /** PDF of the CV; null = no file yet, so the hero hides its "Download CV" button. */
  cvUrl: string | null;
  /**
   * Exactly 2 short tech labels floating around the avatar (e.g. "C# / .NET"), same in every language.
   * The hero has 2 slots for them (the 3rd tag is the certification count); extra labels would be dropped
   * silently, so profileData.test.ts checks the length.
   */
  floatingTags: string[];
};

export type SkillGroup = {
  /** Stable key, same in every language; the UI picks the icon from it. */
  id: string;
  title: string;
  description: string;
};

export type ExperienceItem = {
  id: string;
  role: string;
  organization: string;
  /** null = no single place to name (e.g. a fully remote job). */
  location: string | null;
  /** "YYYY-MM" */
  startDate: string;
  /** "YYYY-MM"; null = current position (rendered as t('period.present')). */
  endDate: string | null;
  highlights: string[];
};

export type EducationItem = {
  id: string;
  school: string;
  major: string;
  /** "YYYY" */
  startYear: string;
  /** "YYYY"; null = still studying. */
  endYear: string | null;
};

export type SpokenLanguage = {
  /** ISO 639-1 code, e.g. "vi", "en". */
  code: string;
  name: string;
  level: string;
};

export type ProjectItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  techStack: string[];
  /** null = no public link (e.g. a desktop app for one shop). */
  url: string | null;
  /**
   * Screenshot, always 1280×720 (16:9) WebP at "/images/projects/<id>.webp" (the card sets width/height from
   * that size and crops it to its banner). null = no screenshot; the UI shows its own placeholder.
   */
  imageUrl: string | null;
};

export type CertificationItem = {
  id: string;
  /** Exam code, e.g. "CCAR-P"; never translated. */
  code: string;
  name: string;
  /** "YYYY-MM"; null = still preparing (rendered as an "in progress" label). */
  earnedDate: string | null;
  /** Public page that verifies the credential (https); null = no link (yet), so the card shows none. */
  credentialUrl: string | null;
};

// No phone number on purpose: the site and the repository are public (see docs/DECISIONS.md).
export type ContactInfo = {
  email: string;
  linkedInUrl: string;
  githubUrl: string;
  facebookUrl: string;
};
