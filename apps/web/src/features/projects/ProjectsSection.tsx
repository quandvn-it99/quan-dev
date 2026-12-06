import { useTranslation } from 'react-i18next';
import { Section } from '../../components/layout/Section';
import { SECTION_ID } from '../../content/navigation';
import { useProfile } from '../../hooks/useProfile';
import { ProjectCard } from './ProjectCard';
import { PROJECT_BANNERS, PROJECT_GRID_CLASS } from './projectClasses';
import { ProjectsSkeleton } from './ProjectsSkeleton';

/**
 * Projects section: one card per project, in the order of the profile data. Loading and error are announced
 * by the hero for the whole page, so this section shows them without a live region.
 */
export function ProjectsSection() {
  const { t } = useTranslation();
  const profileState = useProfile();

  return (
    <Section sectionId={SECTION_ID.projects} title={t('projects.title')}>
      {profileState.status === 'loading' && <ProjectsSkeleton />}
      {profileState.status === 'error' && (
        <p className="text-lg text-muted">{t('section.loadError')}</p>
      )}
      {/* No empty <ul> when there is no project: the section then shows only its heading. */}
      {profileState.status === 'success' && profileState.profile.projects.length > 0 && (
        <ul role="list" className={PROJECT_GRID_CLASS}>
          {profileState.profile.projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              order={index}
              bannerClass={PROJECT_BANNERS[index % PROJECT_BANNERS.length] ?? PROJECT_BANNERS[0]}
            />
          ))}
        </ul>
      )}
    </Section>
  );
}
