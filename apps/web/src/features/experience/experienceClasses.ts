import { CARD_CLASS } from '../../components/ui/cardClasses';
import { cn } from '../../lib/cn';

// Class names shared by the loaded experience content and its loading skeleton, so both have the same frame.

/** Timeline on top, education and languages cards below. */
export const EXPERIENCE_STACK_CLASS = 'flex flex-col gap-scaled-10';

// --- Timeline ---

/**
 * Holds the line and the list (an <ol> may only contain <li>, so the line sits next to it).
 * pl-9 leaves room on the left for the vertical line and the dots.
 */
export const TIMELINE_WRAPPER_CLASS = 'relative pl-9';

export const TIMELINE_LIST_CLASS = 'flex flex-col gap-scaled-7';

/**
 * Vertical line behind the dots. left-2 + w-0.5: centred 9px from the wrapper's left edge, like the dots
 * (-left-9 from the card's padding box = 1px border in, + half of size-4).
 */
export const TIMELINE_LINE_CLASS =
  'absolute top-2 bottom-2 left-2 w-0.5 bg-linear-to-b from-accent-teal via-accent-violet to-transparent';

/**
 * relative: the dot is placed against the card. Kept out of CARD_CLASS, which other cards share.
 * p-6 on phones: with the timeline's pl-9, p-8 left only ~240px for the text at 375px.
 */
export const TIMELINE_CARD_CLASS = cn(
  'relative',
  CARD_CLASS,
  'flex flex-col gap-3.5 p-scaled-6 sm:p-scaled-8',
);

/** top-scaled-7 / sm:top-scaled-9 follow the card padding (scaled too), so the dot stays level with the job title. */
export const TIMELINE_DOT_CLASS =
  'absolute top-scaled-7 -left-9 size-4 rounded-full ring-5 sm:top-scaled-9';

/** Dot, ring and date colour per job, cycling in order. Full class names so Tailwind finds them. */
export const TIMELINE_ACCENTS = [
  { dot: 'bg-accent-teal ring-accent-teal/15', text: 'text-accent-teal' },
  { dot: 'bg-accent-violet ring-accent-violet/15', text: 'text-accent-violet' },
] as const;

export const JOB_TITLE_CLASS = 'text-xl font-bold';

export const JOB_ORGANIZATION_CLASS = 'text-lg font-medium';

export const JOB_HIGHLIGHTS_CLASS = 'list-disc pl-5 leading-[1.8] text-muted';

// --- Education and languages ---

/** 1 column on phones, 2 from md. */
export const BACKGROUND_GRID_CLASS = 'grid gap-scaled-5 md:grid-cols-2';

export const BACKGROUND_CARD_CLASS = cn(
  CARD_CLASS,
  'flex flex-col gap-2.5 p-scaled-6 sm:p-scaled-7.5',
);

export const BACKGROUND_LABEL_CLASS = 'font-mono text-sm tracking-wider text-accent-teal uppercase';
