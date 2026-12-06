import { useTranslation } from 'react-i18next';
import { Section } from '../../components/layout/Section';
import { SECTION_ID } from '../../content/navigation';
import { useProfile } from '../../hooks/useProfile';
import { CertificationCard } from './CertificationCard';
import { CERTIFICATION_ACCENTS, CERTIFICATION_GRID_CLASS } from './certificationClasses';
import { CertificationsSkeleton } from './CertificationsSkeleton';

/**
 * Certifications section: one card per certification, in the order of the profile data. Loading and error are
 * announced by the hero for the whole page, so this section shows them without a live region.
 */
export function CertificationsSection() {
  const { t } = useTranslation();
  const profileState = useProfile();

  return (
    <Section sectionId={SECTION_ID.certifications} title={t('certifications.title')}>
      {profileState.status === 'loading' && <CertificationsSkeleton />}
      {profileState.status === 'error' && (
        <p className="text-lg text-muted">{t('section.loadError')}</p>
      )}
      {/* No empty <ul> when there is no certification: the section then shows only its heading. */}
      {profileState.status === 'success' && profileState.profile.certifications.length > 0 && (
        <ul role="list" className={CERTIFICATION_GRID_CLASS}>
          {profileState.profile.certifications.map((certification, index) => (
            <CertificationCard
              key={certification.id}
              certification={certification}
              order={index}
              accent={
                CERTIFICATION_ACCENTS[index % CERTIFICATION_ACCENTS.length] ??
                CERTIFICATION_ACCENTS[0]
              }
            />
          ))}
        </ul>
      )}
    </Section>
  );
}
