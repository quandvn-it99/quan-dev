import type { ReactNode } from 'react';

type PageIntroProps = {
  title: string;
  description: string;
  /** Optional content under the description, e.g. a link back home. */
  children?: ReactNode;
};

/** The single <h1> of a page with a short description, shared by the home page and the temporary pages. */
export function PageIntro({ title, description, children }: PageIntroProps) {
  return (
    <div className="max-w-3xl">
      <h1 className="text-display font-semibold tracking-tight">{title}</h1>
      <p className="mt-4 text-lg text-muted">{description}</p>
      {children}
    </div>
  );
}
