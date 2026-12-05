import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { getSectionEyebrow, type SectionId } from '../../content/navigation';
import { cn } from '../../lib/cn';

type SectionProps = {
  /** Anchor the menu links to; also builds the heading id (`${sectionId}-title`). */
  sectionId: SectionId;
  /** Text of the <h2>, already translated by the caller. */
  title: string;
  /** Optional line under the heading, already translated. */
  subtitle?: string;
  className?: string;
  children?: ReactNode;
};

/**
 * Shared frame of the content sections (skills, experience, projects, certifications, contact): page width,
 * spacing and the heading block. The <h2> names the section (aria-labelledby), so it is listed as a region
 * with that name. Loading and error states belong to each feature; the heading is always shown.
 */
export function Section({ sectionId, title, subtitle, className, children }: SectionProps) {
  const { t } = useTranslation();
  const titleId = `${sectionId}-title`;
  const eyebrow = getSectionEyebrow(sectionId);

  return (
    <section
      id={sectionId}
      aria-labelledby={titleId}
      className={cn('mx-auto max-w-7xl px-4 py-24 sm:px-6 xl:px-8', className)}
    >
      <div className="flex flex-col gap-3">
        {/* Eyebrow ("01 — Skills") before the <h2>, not inside it: the section's name stays the title alone. */}
        {eyebrow !== null && (
          <p className="font-mono text-sm text-accent-teal">
            {t('section.eyebrow', {
              sectionNumber: eyebrow.sectionNumber,
              label: t(eyebrow.labelKey),
            })}
          </p>
        )}
        <h2 id={titleId} className="text-4xl font-bold tracking-[-0.02em] sm:text-[2.75rem]">
          {title}
        </h2>
        {subtitle !== undefined && <p className="max-w-2xl text-lg text-muted">{subtitle}</p>}
      </div>
      <div className="mt-11">{children}</div>
    </section>
  );
}
