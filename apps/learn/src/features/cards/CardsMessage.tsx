import type { ReactNode, Ref } from 'react';
import { CARD_CLASS } from '../../components/ui/cardClasses';
import { cn } from '../../lib/cn';

type CardsMessageProps = {
  title: string;
  /** Lets the session move keyboard focus to the heading when this screen replaces the card. */
  headingRef?: Ref<HTMLHeadingElement>;
  description: string;
  /** Extra line under the description, e.g. the session summary. */
  detail?: string;
  /** Button or link of the screen. */
  children?: ReactNode;
};

/** Screen without a card (nothing to study, waiting, session complete): a heading, a sentence and one way forward. */
export function CardsMessage({
  title,
  headingRef,
  description,
  detail,
  children,
}: CardsMessageProps) {
  return (
    <section
      className={cn(
        CARD_CLASS,
        'p-panel shadow-glow motion-safe:animate-rise mx-auto mt-8 max-w-xl text-center',
      )}
    >
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-black tracking-tight focus:outline-none"
      >
        {title}
      </h2>
      <p className="mt-3 text-lg text-muted">{description}</p>
      {detail !== undefined && <p className="mt-3 text-body-sm text-muted">{detail}</p>}
      {children}
    </section>
  );
}
