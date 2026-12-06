import { CARD_CLASS } from '../../components/ui/cardClasses';
import { cn } from '../../lib/cn';

// Class names shared by the loaded contact section and its loading skeleton, so both have the same frame.

/**
 * Gradient card around the whole section (eyebrow, heading, content), as in the design. Opaque on purpose:
 * bg-surface under the translucent teal → violet gradient, so the page glows never show through and the
 * text contrast is the same wherever the card sits (checked at its lightest point, see docs/DECISIONS.md).
 */
export const CONTACT_PANEL_CLASS = cn(
  CARD_CLASS,
  'rounded-4xl border-foreground/10 bg-surface bg-linear-135 from-glow-teal/35 to-glow-violet/35 px-scaled-6 py-scaled-12 sm:px-scaled-12 sm:py-scaled-16',
);

/** Email, then links, one block under the other. */
export const CONTACT_BODY_CLASS = 'flex flex-col gap-6';

/** Email link and copy button side by side (wrapping on phones); the status line below takes a whole line. */
export const CONTACT_EMAIL_ROW_CLASS = 'flex flex-wrap items-center gap-3';

export const CONTACT_LINK_LIST_CLASS = 'flex flex-wrap gap-3';

/** Round button frame: 48px high with or without a border (box-sizing includes it). */
const CONTACT_PILL_CLASS =
  'inline-flex min-h-12 items-center gap-2 rounded-full px-5 py-2 text-base sm:px-7';

/** The main action: email in teal, dark text (as the header's Contact button). */
export const CONTACT_PRIMARY_BUTTON_CLASS = cn(
  CONTACT_PILL_CLASS,
  'bg-accent-teal font-bold text-background motion-safe:transition-transform motion-safe:hover:-translate-y-0.5',
);

export const CONTACT_SECONDARY_BUTTON_CLASS = cn(
  CONTACT_PILL_CLASS,
  'border border-foreground/20 bg-foreground/5 font-semibold text-foreground transition-colors hover:bg-foreground/10',
);

/**
 * Line of the copy status ("Email copied"). Always one line high, even when empty, so the links below do not
 * jump when a message appears; basis-full puts it on its own line inside the email row.
 */
export const CONTACT_STATUS_CLASS = 'min-h-6 basis-full text-body-sm text-muted';
