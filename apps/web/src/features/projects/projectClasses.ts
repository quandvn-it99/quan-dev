import { CARD_CLASS } from '../../components/ui/cardClasses';
import { cn } from '../../lib/cn';

// Class names shared by the loaded project cards and their loading skeleton, so both have the same frame.

/** 1 column on phones and tablets, 2 from lg. With an odd number of projects the last card sits alone. */
export const PROJECT_GRID_CLASS = 'grid gap-scaled-7 lg:grid-cols-2';

/** overflow-hidden: the banner (or screenshot) at the top follows the card's rounded corners. */
export const PROJECT_CARD_CLASS = cn(CARD_CLASS, 'flex flex-col overflow-hidden');

/** Banner / screenshot area at the top of the card: 220px high like the design, 198px from lg (90%). */
export const PROJECT_MEDIA_CLASS = 'h-scaled-55 w-full';

export const PROJECT_BODY_CLASS = 'flex flex-col gap-3.5 p-scaled-6 sm:p-scaled-7.5';

export const PROJECT_NAME_CLASS = 'text-xl font-bold';

export const PROJECT_DESCRIPTION_CLASS = 'leading-[1.7] text-foreground/80';

export const PROJECT_TECH_CLASS = 'font-mono text-[13px] text-muted';

/**
 * Intrinsic size of every project screenshot (convention in ProjectItem.imageUrl: 1280×720 WebP). Lets the
 * browser reserve the space before the file arrives; the card then crops it to the banner height.
 */
export const PROJECT_IMAGE_WIDTH = 1280;
export const PROJECT_IMAGE_HEIGHT = 720;

/**
 * Banner gradient of a project without a screenshot, cycling by the card's POSITION in the list, not by
 * project: reordering the projects changes their colours. Today's order gives the design's colours (Om Mani
 * amber, HTien Media violet-pink, grocery POS green). Full class names so Tailwind finds them.
 */
export const PROJECT_BANNERS = [
  'bg-linear-135 from-glow-amber to-glow-orange',
  'bg-linear-135 from-glow-violet to-glow-pink',
  'bg-linear-135 from-glow-green to-glow-teal',
  'bg-linear-135 from-glow-teal to-glow-cyan',
] as const;
