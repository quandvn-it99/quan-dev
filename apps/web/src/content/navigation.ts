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

export type SectionEyebrow = {
  /** Two-digit position in the menu, e.g. '01'. */
  sectionNumber: string;
  /** i18n key of the menu label, e.g. 'nav.skills'. */
  labelKey: NavItem['labelKey'];
};

/**
 * Parts of a section's eyebrow label ("01 — Skills"): its number in the menu order and its menu label.
 * Taken from NAV_ITEMS, so reordering the menu renumbers the sections by itself.
 *
 * Returns null for sections that are not in the menu (top, contact): they get no eyebrow on purpose.
 * Contact is a call-to-action button in the header, not a menu item; revisit in task 11 if its design needs a
 * "05 — …" label.
 */
export function getSectionEyebrow(sectionId: SectionId): SectionEyebrow | null {
  for (const [index, item] of NAV_ITEMS.entries()) {
    if (item.sectionId === sectionId) {
      return { sectionNumber: String(index + 1).padStart(2, '0'), labelKey: item.labelKey };
    }
  }
  return null;
}
