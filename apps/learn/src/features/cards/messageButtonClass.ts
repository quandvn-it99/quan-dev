import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { cn } from '../../lib/cn';

/** Pill button for the one action of a message screen, same look as the "Back to home" link. */
export const MESSAGE_BUTTON_CLASS = cn(
  'mt-6 inline-flex min-h-11 items-center rounded-full border border-foreground/12 px-5 text-body-sm font-semibold text-foreground transition-colors hover:bg-foreground/6',
  FOCUS_RING_CLASS,
);
