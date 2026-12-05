import type { CSSProperties } from 'react';
import { cn } from '../../lib/cn';

// Each glow is a radial gradient: full color in the middle, fading to transparent at the edge of its box.
// It looks like the blurred circles of the design, but a large `filter: blur()` would make phones redraw the
// blur on every frame of the drift animation; a gradient only moves (transform), which the GPU does cheaply.
//
// Position classes place the CENTER of each glow (translate by -50%). Tailwind's translate-* utilities set the
// CSS `translate` property, which adds to the `transform` of the drift animation instead of being replaced.
const GLOW_BASE_CLASS =
  'absolute -translate-y-1/2 bg-radial-[closest-side] from-20% to-transparent motion-safe:animate-drift';

const GLOWS: readonly { className: string; style?: CSSProperties }[] = [
  // Teal, top left (behind the header and the start of the hero).
  {
    className:
      'top-[100px] left-[140px] size-[640px] -translate-x-1/2 from-glow-teal opacity-45 lg:size-[960px]',
  },
  // Violet, top right (behind the avatar); drifts the other way.
  {
    className:
      'top-[400px] right-[100px] size-[680px] translate-x-1/2 from-glow-violet opacity-45 lg:size-[1040px]',
    style: { animationDuration: '20s', animationDirection: 'alternate-reverse' },
  },
  // Amber, middle of the page.
  {
    className:
      'top-1/2 left-[40%] size-[640px] -translate-x-1/2 from-glow-amber opacity-30 lg:size-[1000px]',
    style: { animationDuration: '22s' },
  },
];

/**
 * Decorative background of the whole page: three slowly drifting glows and a faint dot grid.
 * Sits behind the content (-z-10 inside the `isolate` page wrapper in App.tsx), is hidden from screen
 * readers and never catches clicks. Glows only move when the visitor has not asked for reduced motion.
 */
export function PageBackground() {
  return (
    // overflow-hidden: glows reaching past the page edges are cut here and never add a horizontal scrollbar.
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {GLOWS.map((glow) => (
        <div
          key={glow.className}
          style={glow.style}
          className={cn(GLOW_BASE_CLASS, glow.className)}
        />
      ))}
      <div className="absolute inset-0 bg-dot-grid" />
    </div>
  );
}
