/**
 * Keyboard focus ring shared by every link and button, so focus looks the same everywhere in the app.
 * focus-visible: shown for keyboard focus only, not after a mouse click.
 * Uses the foreground color: apps/learn has no accent color yet (apps/web uses outline-accent-teal).
 */
export const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground';
