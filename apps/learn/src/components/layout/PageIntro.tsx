import type { ReactNode } from 'react';
import { PAGE_DESCRIPTION_CLASS, PAGE_TITLE_CLASS } from './pageClasses';

type PageIntroProps = {
  title: string;
  description: string;
  /** Optional content under the description, e.g. a link back home. */
  children?: ReactNode;
};

/** The single <h1> of a page with a short description, shared by the temporary pages and the not-found page. */
export function PageIntro({ title, description, children }: PageIntroProps) {
  return (
    <div className="motion-safe:animate-rise max-w-3xl">
      <h1 className={PAGE_TITLE_CLASS}>{title}</h1>
      <p className={PAGE_DESCRIPTION_CLASS}>{description}</p>
      {children}
    </div>
  );
}
