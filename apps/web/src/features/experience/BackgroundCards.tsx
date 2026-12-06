import { useTranslation } from 'react-i18next';
import { CARD_HOVER_CLASS } from '../../components/ui/cardClasses';
import { DateRange } from '../../components/ui/DateRange';
import { Reveal } from '../../components/ui/Reveal';
import type { EducationItem, SpokenLanguage } from '../../content/profileTypes';
import { cn } from '../../lib/cn';
import {
  BACKGROUND_CARD_CLASS,
  BACKGROUND_GRID_CLASS,
  BACKGROUND_LABEL_CLASS,
} from './experienceClasses';

type BackgroundCardsProps = {
  education: EducationItem[];
  languages: SpokenLanguage[];
};

/**
 * Education and spoken languages, in two cards under the timeline. A card with an empty list is not shown
 * (no heading over an empty <ul>), and nothing at all when both are empty.
 */
export function BackgroundCards({ education, languages }: BackgroundCardsProps) {
  const { t } = useTranslation();

  if (education.length === 0 && languages.length === 0) {
    return null;
  }

  return (
    <div className={BACKGROUND_GRID_CLASS}>
      {education.length > 0 && (
        <Reveal className={cn(BACKGROUND_CARD_CLASS, CARD_HOVER_CLASS)}>
          <h3 className={BACKGROUND_LABEL_CLASS}>{t('experience.educationLabel')}</h3>
          {/* A list even with one school today: it is a list of schools. */}
          <ul role="list" className="flex flex-col gap-4">
            {education.map((school) => (
              <li key={school.id} className="flex flex-col gap-1">
                <p className="text-xl font-bold">{school.school}</p>
                <p className="text-muted">
                  {school.major} ·{' '}
                  <DateRange
                    start={school.startYear}
                    end={school.endYear}
                    presentLabel={t('period.present')}
                  />
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      {languages.length > 0 && (
        <Reveal order={1} className={cn(BACKGROUND_CARD_CLASS, CARD_HOVER_CLASS)}>
          <h3 className={BACKGROUND_LABEL_CLASS}>{t('experience.languagesLabel')}</h3>
          {/* Names are already in the page language ("Vietnamese" / "Tiếng Việt"), so no lang attribute. */}
          <ul role="list" className="flex flex-col gap-1.5 text-lg">
            {languages.map((language) => (
              <li key={language.code}>
                <span className="font-semibold">{language.name}</span> · {language.level}
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </div>
  );
}
