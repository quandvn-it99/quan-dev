import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { getSectionEyebrow, type SectionId } from '../../content/navigation';
import { cn } from '../../lib/cn';
import { Reveal } from '../ui/Reveal';

type SectionProps = {
  /** Anchor the menu links to; also builds the heading id (`${sectionId}-title`). */
  sectionId: SectionId;
  /**
   * Content of the <h2>, already translated by the caller. Usually plain text; a ReactNode lets a section
   * style part of it (contact highlights "Let’s talk."). Keep it text only: it is the region's name.
   */
  title: ReactNode;
  /** Optional line under the heading, already translated. */
  subtitle?: string;
  className?: string;
  /**
   * Classes of an optional box around the heading and the content (contact: a gradient card, eyebrow inside).
   * Without it there is no extra wrapper.
   */
  panelClassName?: string;
  children?: ReactNode;
};

/**
 * Shared frame of the content sections (skills, experience, projects, certifications, contact): page width,
 * spacing and the heading block. The <h2> names the section (aria-labelledby), so it is listed as a region
 * with that name. Loading and error states belong to each feature; the heading is always shown.
 * The heading block fades up when it scrolls into view (Reveal); each feature reveals its own cards.
 */
export function Section({
  sectionId,
  title,
  subtitle,
  className,
  panelClassName,
  children,
}: SectionProps) {
  const { t } = useTranslation();
  const titleId = `${sectionId}-title`;
  const eyebrow = getSectionEyebrow(sectionId);

  const body = (
    <>
      <Reveal className="flex flex-col gap-3">
        {/* Eyebrow ("01 — Skills") before the <h2>, not inside it: the section's name stays the title alone. */}
        {eyebrow !== null && (
          <p className="font-mono text-sm text-accent-teal">
            {t('section.eyebrow', {
              sectionNumber: eyebrow.sectionNumber,
              label: t(eyebrow.labelKey),
            })}
          </p>
        )}
        {/* text-section-title: 36px phones, 44px from sm, 40px from lg (packages/ui/layout.css). */}
        <h2 id={titleId} className="text-section-title font-bold tracking-[-0.02em]">
          {title}
        </h2>
        {subtitle !== undefined && <p className="max-w-2xl text-lg text-muted">{subtitle}</p>}
      </Reveal>
      <div className="mt-11 lg:mt-10">{children}</div>
    </>
  );

  return (
    <section
      id={sectionId}
      aria-labelledby={titleId}
      className={cn('page-container page-section', className)}
    >
      {panelClassName === undefined ? body : <div className={panelClassName}>{body}</div>}
    </section>
  );
}
