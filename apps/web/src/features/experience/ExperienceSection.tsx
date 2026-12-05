import { useTranslation } from 'react-i18next';
import { Section } from '../../components/layout/Section';
import { SECTION_ID } from '../../content/navigation';
import { useProfile } from '../../hooks/useProfile';
import { BackgroundCards } from './BackgroundCards';
import { EXPERIENCE_STACK_CLASS } from './experienceClasses';
import { ExperienceSkeleton } from './ExperienceSkeleton';
import { ExperienceTimeline } from './ExperienceTimeline';

/**
 * Experience section: jobs as a timeline, then education and spoken languages. Loading and error are
 * announced by the hero for the whole page, so this section shows them without a live region.
 */
export function ExperienceSection() {
  const { t } = useTranslation();
  const profileState = useProfile();

  return (
    <Section sectionId={SECTION_ID.experience} title={t('experience.title')}>
      {profileState.status === 'loading' && <ExperienceSkeleton />}
      {profileState.status === 'error' && (
        <p className="text-lg text-muted">{t('section.loadError')}</p>
      )}
      {profileState.status === 'success' && (
        <div className={EXPERIENCE_STACK_CLASS}>
          {/* No empty <ol> (nor a timeline line without dots) when there is no job. */}
          {profileState.profile.experience.length > 0 && (
            <ExperienceTimeline jobs={profileState.profile.experience} />
          )}
          <BackgroundCards
            education={profileState.profile.education}
            languages={profileState.profile.languages}
          />
        </div>
      )}
    </Section>
  );
}
