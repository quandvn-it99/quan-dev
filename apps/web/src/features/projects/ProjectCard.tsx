import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CARD_HOVER_CLASS } from '../../components/ui/cardClasses';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { Reveal } from '../../components/ui/Reveal';
import type { ProjectItem } from '../../content/profileTypes';
import { cn } from '../../lib/cn';
import {
  type PROJECT_BANNERS,
  PROJECT_BODY_CLASS,
  PROJECT_CARD_CLASS,
  PROJECT_DESCRIPTION_CLASS,
  PROJECT_IMAGE_HEIGHT,
  PROJECT_IMAGE_WIDTH,
  PROJECT_MEDIA_CLASS,
  PROJECT_NAME_CLASS,
  PROJECT_TECH_CLASS,
} from './projectClasses';

type ProjectCardProps = {
  project: ProjectItem;
  /** Gradient shown when the project has no screenshot; only the gradients declared in PROJECT_BANNERS. */
  bannerClass: (typeof PROJECT_BANNERS)[number];
  /** Position in the grid (0 first), for the one-by-one scroll reveal. */
  order: number;
};

/**
 * One project: screenshot (or a gradient banner with the name) on top, then name, category, description,
 * tech stack and, when there is one, a link to the live project.
 */
export function ProjectCard({ project, bannerClass, order }: ProjectCardProps) {
  const { t } = useTranslation();

  return (
    <Reveal as="li" order={order} className={cn(PROJECT_CARD_CLASS, CARD_HOVER_CLASS)}>
      {project.imageUrl !== null ? (
        <img
          src={project.imageUrl}
          alt={t('projects.screenshotAlt', { name: project.name })}
          width={PROJECT_IMAGE_WIDTH}
          height={PROJECT_IMAGE_HEIGHT}
          loading="lazy"
          decoding="async"
          className={cn(PROJECT_MEDIA_CLASS, 'object-cover')}
        />
      ) : (
        // Decoration only: the name is read once, from the <h3> below.
        <div
          aria-hidden="true"
          className={cn(PROJECT_MEDIA_CLASS, 'flex items-center justify-center px-6', bannerClass)}
        >
          <span className="text-center text-4xl font-bold tracking-[-0.03em] text-foreground/90 sm:text-5xl lg:text-[3.5rem]">
            {project.name}
          </span>
        </div>
      )}

      <div className={PROJECT_BODY_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h3 className={PROJECT_NAME_CLASS}>{project.name}</h3>
          <p className="rounded-full bg-accent-teal/10 px-3 py-1.5 font-mono text-xs text-accent-teal">
            {project.category}
          </p>
        </div>
        <p className={PROJECT_DESCRIPTION_CLASS}>{project.description}</p>
        {/* No empty line when the project lists no tech (same idea as no empty <ul>). */}
        {project.techStack.length > 0 && (
          <p className={PROJECT_TECH_CLASS}>{project.techStack.join(' · ')}</p>
        )}
        {project.url !== null && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex min-h-11 items-center gap-1.5 self-start rounded-md font-semibold text-accent-teal underline-offset-4 hover:underline',
              FOCUS_RING_CLASS,
            )}
          >
            {t('projects.visitProject', { name: project.name })}
            <ArrowUpRight aria-hidden="true" className="size-4" />
            {/* The space text node keeps the accessible name readable: "Visit Om Mani (opens in a new tab)". */}{' '}
            <span className="sr-only">{t('nav.opensInNewTab')}</span>
          </a>
        )}
      </div>
    </Reveal>
  );
}
