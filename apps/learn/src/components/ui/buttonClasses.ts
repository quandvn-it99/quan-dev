import { cn } from '../../lib/cn';
import { FOCUS_RING_CLASS } from './focusClasses';

// Shape shared by every pill button and button-like link: 44px tap target, bold label.
const PILL_BASE_CLASS = cn(
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 text-body-sm font-bold transition-[translate,scale,opacity,background-color] duration-200 disabled:cursor-not-allowed disabled:opacity-45',
  FOCUS_RING_CLASS,
);

/**
 * Main action: pink to violet gradient with white text (the darker "strong" stops keep white at 4.8:1 or more).
 * Grows a little on hover, shrinks when pressed; both only without reduced motion.
 */
export const PRIMARY_BUTTON_CLASS = cn(
  PILL_BASE_CLASS,
  'from-accent-pink-strong to-accent-violet-strong shadow-button bg-linear-135 text-white motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97] motion-safe:disabled:translate-y-0 motion-safe:disabled:scale-100',
);

/** Secondary action: glass background with a border (the prototype's "ghost" button). */
export const GHOST_BUTTON_CLASS = cn(
  PILL_BASE_CLASS,
  'border-surface-border border bg-surface text-foreground hover:bg-foreground/10',
);
