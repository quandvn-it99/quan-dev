// Card look shared by every content section (skills, experience, …), so all cards on the page match.

/**
 * Rounded, bordered, translucent card. No padding or layout: each section sets its own.
 * No backdrop-blur: blurring the moving background glows behind many cards is heavy on phones.
 */
export const CARD_CLASS = 'rounded-[20px] border border-foreground/8 bg-surface/70';

/** Lifts on hover only when motion is allowed; the border and glow change in every case. */
export const CARD_HOVER_CLASS =
  'transition-[border-color,box-shadow] hover:border-accent-teal/60 hover:shadow-xl hover:shadow-accent-teal/20 motion-safe:transition-[translate,border-color,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-2';
