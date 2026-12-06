import { CARD_CLASS } from '../../components/ui/cardClasses';
import { cn } from '../../lib/cn';

// Class names shared by the loaded certification cards and their loading skeleton, so both have the same frame.

/**
 * 1 column on phones, 2 from sm, 4 from xl. Cards in a row stretch to the tallest one.
 * 4 columns start at xl, not lg, like the skills grid: at 1024px a card would be only ~180px wide inside.
 */
export const CERTIFICATION_GRID_CLASS = 'grid gap-scaled-5 sm:grid-cols-2 xl:grid-cols-4';

export const CERTIFICATION_CARD_CLASS = cn(
  CARD_CLASS,
  'flex flex-col gap-4 p-scaled-6 sm:p-scaled-7',
);

/**
 * Extra look of a certification still in preparation: a dashed, more visible border. With the hourglass icon
 * and the "In progress" label, the card differs from an earned one without relying on colour alone.
 */
export const CERTIFICATION_PENDING_CARD_CLASS = 'border-dashed border-foreground/30';

/** Icon on the left, exam code on the right. */
export const CERTIFICATION_TOP_ROW_CLASS = 'flex items-center justify-between gap-3';

export const CERTIFICATION_ICON_BOX_CLASS =
  'flex size-scaled-12 shrink-0 items-center justify-center rounded-[14px]';

export const CERTIFICATION_CODE_CLASS = 'font-mono text-sm font-semibold tracking-wide';

export const CERTIFICATION_NAME_CLASS = 'text-xl font-bold';

/** mt-auto: the date (or label) sits at the bottom, level across the cards of a row. */
export const CERTIFICATION_FOOTER_CLASS = 'mt-auto flex flex-col items-start gap-2 pt-1';

export const CERTIFICATION_STATUS_CLASS = 'text-body-sm text-muted';

/**
 * Icon box and code colour of an EARNED certification, cycling by the card's POSITION in the list, not by
 * certification: reordering them changes their colours. Today's order gives the design's colours (amber,
 * teal, violet); a certification in preparation is always grey (CERTIFICATION_PENDING_ACCENT), whatever its
 * position. Full class names so Tailwind finds them.
 */
export const CERTIFICATION_ACCENTS = [
  { iconBox: 'bg-accent-amber/12 text-accent-amber', code: 'text-accent-amber' },
  { iconBox: 'bg-accent-teal/12 text-accent-teal', code: 'text-accent-teal' },
  { iconBox: 'bg-accent-violet/12 text-accent-violet', code: 'text-accent-violet' },
] as const;

/** One entry of CERTIFICATION_ACCENTS: the colours a card receives from its position. */
export type CertificationAccent = (typeof CERTIFICATION_ACCENTS)[number];

export const CERTIFICATION_PENDING_ACCENT = {
  iconBox: 'bg-foreground/6 text-muted',
  code: 'text-muted',
} as const;
