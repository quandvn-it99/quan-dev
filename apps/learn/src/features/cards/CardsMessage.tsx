import type { ReactNode, Ref } from 'react';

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
    <section className="mt-8 max-w-xl rounded-2xl border border-foreground/12 bg-foreground/4 p-6 sm:p-8">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-semibold tracking-tight focus:outline-none"
      >
        {title}
      </h2>
      <p className="mt-3 text-lg text-muted">{description}</p>
      {detail !== undefined && <p className="mt-3 text-body-sm text-muted">{detail}</p>}
      {children}
    </section>
  );
}
