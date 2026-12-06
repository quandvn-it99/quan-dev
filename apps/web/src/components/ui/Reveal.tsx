import { useReducedMotion } from 'motion/react';
import { lazy, Suspense, type ComponentType } from 'react';
import { REVEAL_HIDDEN_OFFSET_PX, type RevealProps } from './revealTypes';

/** Same start look as RevealMotion, written as plain CSS: shown while the animated half is still loading. */
const HIDDEN_STYLE = { opacity: 0, transform: `translateY(${String(REVEAL_HIDDEN_OFFSET_PX)}px)` };

/** Plain element, no Motion style: reduced motion, or the animated half could not be loaded. */
function StillElement({ as = 'div', className, children }: RevealProps) {
  const Element = as;
  return <Element className={className}>{children}</Element>;
}

/** Longest wait for the animated chunk before the content is shown without animation. */
export const REVEAL_CHUNK_TIMEOUT_MS = 4000;

type RevealModule = { default: ComponentType<RevealProps> };

const STILL_MODULE: RevealModule = { default: StillElement };

/**
 * The animated half arrives in a second chunk after the first render (see RevealMotion). If that chunk cannot load
 * (flaky mobile network, or a new deploy renamed the file while the page was loading), or takes longer than
 * REVEAL_CHUNK_TIMEOUT_MS (a request that hangs), the content is shown as a plain element instead: React.lazy would
 * otherwise throw to the page, or the content would stay in its hidden start style. Nothing is thrown again, so
 * there is no rejected promise left for anyone to handle.
 *
 * React.lazy keeps the first result for the whole visit: after a failure or a timeout nothing animates until the
 * page is reloaded, even if the chunk arrives later (see docs/DECISIONS.md).
 * React.lazy needs a `default` export; the file itself keeps a named export (.claude/rules/naming.md).
 */
const LazyRevealMotion = lazy(async (): Promise<RevealModule> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<RevealModule>((resolve) => {
    timeoutId = setTimeout(() => {
      resolve(STILL_MODULE);
    }, REVEAL_CHUNK_TIMEOUT_MS);
  });
  const loaded = import('./RevealMotion').then(({ RevealMotion }): RevealModule => ({
    default: RevealMotion,
  }));

  try {
    return await Promise.race([loaded, timeout]);
  } catch {
    return STILL_MODULE;
  } finally {
    clearTimeout(timeoutId);
  }
});

/**
 * Fades its content up the first time it scrolls into view. Only for content below the hero: nothing on the first
 * screen may wait for scrolling or for JavaScript.
 *
 * With reduced motion it renders a plain element with no Motion style at all, so the content is there at once
 * (the scroll counterpart of `motion-safe:` on CSS animations).
 *
 * Only this light half is in the first JavaScript file (Motion's useReducedMotion is a few hundred bytes). Until the
 * animated half has loaded, the element is already in the page (text readable by screen readers and search engines)
 * in its hidden start style. When it arrives, React swaps the element for Motion's: its children mount again, once,
 * right after page load, before anyone interacts with them.
 *
 * `data-reveal` lets the print stylesheet show content that was never scrolled to (src/styles/index.css).
 *
 * Reduced motion is read once, when the element mounts (Motion's useReducedMotion does not follow later changes of
 * the system setting); see docs/DECISIONS.md.
 */
export function Reveal(props: RevealProps) {
  const shouldReduceMotion = useReducedMotion() === true;

  if (shouldReduceMotion) {
    return <StillElement {...props} />;
  }

  const { as = 'div', className, children } = props;
  const Element = as;

  return (
    <Suspense
      fallback={
        <Element className={className} data-reveal="" style={HIDDEN_STYLE}>
          {children}
        </Element>
      }
    >
      <LazyRevealMotion {...props} />
    </Suspense>
  );
}
