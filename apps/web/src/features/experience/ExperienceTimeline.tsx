import { useTranslation } from 'react-i18next';
import { CARD_HOVER_CLASS } from '../../components/ui/cardClasses';
import { DateRange } from '../../components/ui/DateRange';
import { Reveal } from '../../components/ui/Reveal';
import type { ExperienceItem } from '../../content/profileTypes';
import { cn } from '../../lib/cn';
import {
  JOB_HIGHLIGHTS_CLASS,
  JOB_ORGANIZATION_CLASS,
  JOB_TITLE_CLASS,
  TIMELINE_ACCENTS,
  TIMELINE_CARD_CLASS,
  TIMELINE_DOT_CLASS,
  TIMELINE_LINE_CLASS,
  TIMELINE_LIST_CLASS,
  TIMELINE_WRAPPER_CLASS,
} from './experienceClasses';

type ExperienceTimelineProps = {
  jobs: ExperienceItem[];
};

/** Jobs in the order of the profile data, as an ordered list with a vertical line and one dot per job. */
export function ExperienceTimeline({ jobs }: ExperienceTimelineProps) {
  const { t } = useTranslation();

  return (
    <div className={TIMELINE_WRAPPER_CLASS}>
      <span aria-hidden="true" className={TIMELINE_LINE_CLASS} />
      <ol role="list" className={TIMELINE_LIST_CLASS}>
        {jobs.map((job, index) => {
          const accent = TIMELINE_ACCENTS[index % TIMELINE_ACCENTS.length] ?? TIMELINE_ACCENTS[0];

          return (
            // One job per row: each card reveals on its own when it reaches the screen, so no stagger (order).
            <Reveal as="li" key={job.id} className={cn(TIMELINE_CARD_CLASS, CARD_HOVER_CLASS)}>
              <span aria-hidden="true" className={cn(TIMELINE_DOT_CLASS, accent.dot)} />
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <h3 className={JOB_TITLE_CLASS}>{job.role}</h3>
                <p className={cn('font-mono text-sm', accent.text)}>
                  <DateRange
                    start={job.startDate}
                    end={job.endDate}
                    presentLabel={t('period.present')}
                  />
                </p>
              </div>
              <p className={JOB_ORGANIZATION_CLASS}>
                {job.organization}
                {job.location !== null && ` · ${job.location}`}
              </p>
              {job.highlights.length > 0 && (
                <ul className={JOB_HIGHLIGHTS_CLASS}>
                  {/* Static list that never reorders: the index is a stable, unique key. */}
                  {job.highlights.map((highlight, highlightIndex) => (
                    <li key={highlightIndex}>{highlight}</li>
                  ))}
                </ul>
              )}
            </Reveal>
          );
        })}
      </ol>
    </div>
  );
}
