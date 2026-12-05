// Section anchors shared by the header menu and the sections themselves, so ids cannot drift apart.

export const NAV_ITEMS = [
  { sectionId: 'skills', labelKey: 'nav.skills' },
  { sectionId: 'experience', labelKey: 'nav.experience' },
  { sectionId: 'projects', labelKey: 'nav.projects' },
  { sectionId: 'certifications', labelKey: 'nav.certifications' },
] as const;

export const CONTACT_SECTION_ID = 'contact';

export type NavItem = (typeof NAV_ITEMS)[number];
