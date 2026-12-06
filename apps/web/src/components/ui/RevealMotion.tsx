import { domAnimation, LazyMotion, m } from 'motion/react';
import { REVEAL_HIDDEN_OFFSET_PX, type RevealProps } from './revealTypes';

const HIDDEN_STATE = { opacity: 0, y: REVEAL_HIDDEN_OFFSET_PX };
const SHOWN_STATE = { opacity: 1, y: 0 };

/** Starts once a fifth of the element is on screen; plays once and never hides again when scrolled away. */
const REVEAL_VIEWPORT = { once: true, amount: 0.2 };

const REVEAL_DURATION_SECONDS = 0.6;
/** Same curve as the hero's page-load fade-up (--animate-fade-up in src/styles/index.css). */
const REVEAL_EASE = [0.2, 0.7, 0.2, 1] as const;
const STAGGER_SECONDS = 0.08;
/** Items after the fourth wait no longer than the fourth, so a long list never waits for seconds. */
const MAX_STAGGER_STEPS = 3;

/**
 * The animated half of <Reveal>, in its own chunk with everything it needs from Motion: the `m` components, their
 * core (visual element, motion values, frame loop) and the `domAnimation` features. Only <Reveal> loads it
 * (React.lazy), after the first render; do not import it anywhere else, or Motion lands in the first JavaScript file.
 *
 * LazyMotion sits here, around each element, not around the whole app: LazyMotion itself pulls Motion's core, so at
 * the app root it would bring about 7 kB gzip back into the first file. It only provides a context (no DOM).
 * `strict` throws when a `motion.*` component renders inside, children included (outside production only, so ESLint
 * also blocks importing `motion`).
 */
export function RevealMotion({ as = 'div', order = 0, className, children }: RevealProps) {
  // Both are module-level Motion components, so this picks one; it does not create a component during render.
  const MotionElement = as === 'li' ? m.li : m.div;

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionElement
        className={className}
        data-reveal=""
        initial={HIDDEN_STATE}
        whileInView={SHOWN_STATE}
        viewport={REVEAL_VIEWPORT}
        transition={{
          duration: REVEAL_DURATION_SECONDS,
          ease: REVEAL_EASE,
          delay: Math.min(order, MAX_STAGGER_STEPS) * STAGGER_SECONDS,
        }}
      >
        {children}
      </MotionElement>
    </LazyMotion>
  );
}
