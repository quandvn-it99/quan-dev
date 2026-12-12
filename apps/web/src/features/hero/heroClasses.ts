// Class names shared by the loaded hero and its loading skeleton. Both use the same sizes, so the layout does
// not jump when the profile arrives.

// The section spans the full page width and clips what sticks out sideways (avatar glow, floating tags), so
// they are cut at the edge of the screen. Clipping on the max-w container instead would cut them at the
// container edge, 80px inside the screen at 1440px. `clip` (not `hidden`) adds no scroll container and
// leaves vertical overflow visible, so the glow may still spread above and below the section.
export const HERO_SECTION_CLASS = 'overflow-x-clip';

// Fixed top padding (48px phones, 56px from lg) under the sticky header; the hero is not stretched to the
// screen height, so the gap does not depend on it. From lg the gaps are 90% of the first design (see
// packages/ui/layout.css): 64 → 56px between the columns, 112 → 100px below.
export const HERO_CONTAINER_CLASS =
  'page-container grid items-center gap-16 pt-12 pb-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-14 lg:pt-14 lg:pb-25';

export const HERO_TEXT_COLUMN_CLASS = 'flex min-w-0 flex-col gap-7';

export const HERO_TITLE_ID = 'hero-title';

/** text-display: 40px on phones, 6.5vw in between, at most 80px (packages/ui/layout.css). */
export const HERO_TITLE_CLASS = 'text-display font-bold tracking-[-0.03em]';

/** text-xl is 18px from lg (packages/ui/layout.css); the line length shrinks with it (600 → 540px). */
export const HERO_BIO_CLASS = 'max-w-[600px] text-lg leading-[1.65] sm:text-xl lg:max-w-[540px]';

/** 256px on phones, 320px from sm, 324px from lg (90% of the first 360px). */
export const HERO_AVATAR_SIZE_CLASS = 'size-64 sm:size-80 lg:size-81';

// Page-load animation, only when the visitor has not asked for reduced motion (motion-safe:).
export const FADE_UP_CLASS = 'motion-safe:animate-fade-up';
