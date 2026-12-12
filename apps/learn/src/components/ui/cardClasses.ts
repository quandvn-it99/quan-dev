/**
 * Glass card of the prototype: see-through dark surface and a thin light border. Padding, layout and the violet glow
 * (shadow-glow, on cards that are not links) are added where the card is used, not here.
 */
export const CARD_CLASS =
  'rounded-card border border-surface-border bg-surface md:backdrop-blur-[12px]';

/**
 * Card that is a link (home page): lifts and tilts a little on hover, the border turns violet and the glow appears.
 * The lift is behind motion-safe (hover movement counts as motion), the color change is not.
 */
export const CARD_HOVER_CLASS =
  'transition-[translate,rotate,border-color,box-shadow] duration-300 hover:border-accent-violet hover:shadow-glow motion-safe:hover:-translate-y-1.5 motion-safe:hover:-rotate-[0.4deg]';
