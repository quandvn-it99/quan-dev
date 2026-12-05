// Class names shared by the loaded hero and its loading skeleton. Both use the same sizes, so the layout does
// not jump when the profile arrives.

// The section spans the full page width and clips what sticks out sideways (avatar glow, floating tags), so
// they are cut at the edge of the screen. Clipping on the max-w container instead would cut them at the
// container edge, 80px inside the screen at 1440px. `clip` (not `hidden`) adds no scroll container and
// leaves vertical overflow visible, so the glow may still spread above and below the section.
export const HERO_SECTION_CLASS = 'overflow-x-clip';

// Fixed top padding (48px phones, 64px from lg) under the sticky header; the hero is not stretched to the
// screen height, so the gap does not depend on it.
export const HERO_CONTAINER_CLASS =
  'mx-auto grid max-w-7xl items-center gap-16 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:pt-16 lg:pb-28 xl:px-8';

export const HERO_TEXT_COLUMN_CLASS = 'flex min-w-0 flex-col gap-7';

export const HERO_TITLE_ID = 'hero-title';

export const HERO_TITLE_CLASS =
  'text-[clamp(2.5rem,6.5vw,5.5rem)] leading-[1.1] font-bold tracking-[-0.03em]';

export const HERO_BIO_CLASS = 'max-w-[600px] text-lg leading-[1.65] sm:text-xl';

/** 256px on phones, 320px from sm, 360px from lg. */
export const HERO_AVATAR_SIZE_CLASS = 'size-64 sm:size-80 lg:size-90';

// Page-load animation, only when the visitor has not asked for reduced motion (motion-safe:).
export const FADE_UP_CLASS = 'motion-safe:animate-fade-up';
