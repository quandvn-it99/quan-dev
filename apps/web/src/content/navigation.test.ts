import { describe, expect, it } from 'vitest';
import { getSectionEyebrow, NAV_ITEMS, SECTION_ID } from './navigation';

describe('getSectionEyebrow', () => {
  it('numbers the menu sections in menu order, with two digits and their menu label', () => {
    expect(NAV_ITEMS.map((item) => getSectionEyebrow(item.sectionId))).toEqual([
      { sectionNumber: '01', labelKey: 'nav.skills' },
      { sectionNumber: '02', labelKey: 'nav.experience' },
      { sectionNumber: '03', labelKey: 'nav.projects' },
      { sectionNumber: '04', labelKey: 'nav.certifications' },
    ]);
  });

  it('returns null for sections that are not in the menu', () => {
    expect(getSectionEyebrow(SECTION_ID.top)).toBeNull();
    expect(getSectionEyebrow(SECTION_ID.contact)).toBeNull();
  });
});
