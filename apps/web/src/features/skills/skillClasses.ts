import { CARD_CLASS } from '../../components/ui/cardClasses';
import { cn } from '../../lib/cn';

// Class names shared by the loaded skills content and its loading skeleton. Both use the same sizes, so the
// layout does not jump when the profile arrives.

// --- Skill cards ---

/**
 * 1 column on phones, 2 from sm, 4 from xl. Cards in a row stretch to the tallest one.
 * 4 columns start at xl, not lg: at 1024px a card is only ~180px wide inside and descriptions run to 5 lines.
 */
export const SKILL_GRID_CLASS = 'grid gap-scaled-5 sm:grid-cols-2 xl:grid-cols-4';

export const SKILL_CARD_CLASS = cn(CARD_CLASS, 'flex flex-col gap-3.5 p-scaled-7.5');

export const SKILL_ICON_BOX_CLASS =
  'flex size-scaled-12 items-center justify-center rounded-[14px]';

export const SKILL_TITLE_CLASS = 'text-xl font-bold';

export const SKILL_DESCRIPTION_CLASS = 'text-body-sm leading-[1.7] text-muted';

// --- Tech strip ---

/**
 * Full-width strip (clipped at the screen edge, see .claude/rules/frontend.md). The vertical padding and the
 * one text-lg line give the same height to the loaded strip and to its skeleton.
 */
export const MARQUEE_STRIP_CLASS =
  'relative overflow-x-clip border-y border-foreground/6 bg-foreground/2 py-scaled-5.5 font-mono text-lg';
