import { AnimatePresence, LazyMotion, m, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

type CardTransitionProps = {
  /** Changes with every new card: the old card slides out, the new one slides in. */
  cardId: string;
  children: ReactNode;
};

const SLIDE_OFFSET_PX = 24;
const SLIDE_DURATION_SECONDS = 0.18;

// The features are a second chunk: the card is on screen first, animation arrives a moment later.
const loadMotionFeatures = () => import('./motionFeatures').then((module) => module.domAnimation);

/**
 * Moves a card in and out when the next one comes (Motion, interaction-driven animation). Only `opacity` and `x`
 * change, so nothing around the card moves. With reduced motion the card is a plain element: the next card just
 * replaces the old one.
 * `initial={false}`: the first card of the session does not animate in (it is already there when the page opens).
 */
export function CardTransition({ cardId, children }: CardTransitionProps) {
  const shouldReduceMotion = useReducedMotion() === true;

  if (shouldReduceMotion) {
    return <div>{children}</div>;
  }

  return (
    <LazyMotion features={loadMotionFeatures}>
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={cardId}
          initial={{ opacity: 0, x: SLIDE_OFFSET_PX }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -SLIDE_OFFSET_PX }}
          transition={{ duration: SLIDE_DURATION_SECONDS, ease: 'easeOut' }}
        >
          {children}
        </m.div>
      </AnimatePresence>
    </LazyMotion>
  );
}
