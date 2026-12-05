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

/**
 * Sections that carry an eyebrow ("01 — Skills"), in page order: the menu, then contact. Contact is a
 * call-to-action button in the header, not a menu item, but the design still labels it "05 — Contact".
 */
const NUMBERED_SECTIONS = [
  ...NAV_ITEMS,
  { sectionId: SECTION_ID.contact, labelKey: 'nav.contact' },
] as const;

export type SectionEyebrow = {
  /** Two-digit position in NUMBERED_SECTIONS, e.g. '01'. */
  sectionNumber: string;
  /** i18n key of the section label, e.g. 'nav.skills'. */
  labelKey: (typeof NUMBERED_SECTIONS)[number]['labelKey'];
};

/**
 * Parts of a section's eyebrow label ("01 — Skills"): its number and its label.
 * Taken from NUMBERED_SECTIONS (the menu order, then contact), so reordering the menu renumbers the sections
 * by itself and contact stays last.
 *
 * Returns null for the hero (top): it has no eyebrow.
 */
export function getSectionEyebrow(sectionId: SectionId): SectionEyebrow | null {
  for (const [index, item] of NUMBERED_SECTIONS.entries()) {
    if (item.sectionId === sectionId) {
      return { sectionNumber: String(index + 1).padStart(2, '0'), labelKey: item.labelKey };
    }
  }
  return null;
}
