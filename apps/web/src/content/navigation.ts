// Section anchors shared by the header menu, the hero buttons and the sections themselves,
// so ids cannot drift apart.

export const SECTION_ID = {
  /** The hero; the header logo links here. */
  top: 'top',
  skills: 'skills',
  experience: 'experience',
  projects: 'projects',
  certifications: 'certifications',
  contact: 'contact',
} as const;

/** Union of every section id ('top' | 'skills' | …), like an enum SectionId in C#. */
export type SectionId = (typeof SECTION_ID)[keyof typeof SECTION_ID];

export const NAV_ITEMS = [
  { sectionId: SECTION_ID.skills, labelKey: 'nav.skills' },
  { sectionId: SECTION_ID.experience, labelKey: 'nav.experience' },
  { sectionId: SECTION_ID.projects, labelKey: 'nav.projects' },
  { sectionId: SECTION_ID.certifications, labelKey: 'nav.certifications' },
] as const;

export type NavItem = (typeof NAV_ITEMS)[number];
