import { SKELETON_BONE_CLASS } from '../../components/ui/skeletonClasses';
import { cn } from '../../lib/cn';
import {
  BACKGROUND_CARD_CLASS,
  BACKGROUND_GRID_CLASS,
  BACKGROUND_LABEL_CLASS,
  EXPERIENCE_STACK_CLASS,
  JOB_HIGHLIGHTS_CLASS,
  JOB_ORGANIZATION_CLASS,
  JOB_TITLE_CLASS,
  TIMELINE_CARD_CLASS,
  TIMELINE_LIST_CLASS,
  TIMELINE_WRAPPER_CLASS,
} from './experienceClasses';

/** Today's content has 2 jobs (FPT Software, freelance). */
const JOB_COUNT = 2;

/**
 * 4 highlight lines in every job card: roughly the longer job (FPT, 4 highlights) at desktop width. The other
 * job has 3, and highlights wrap to more lines on phones; close enough for this approximate skeleton.
 */
const HIGHLIGHT_LINE_WIDTHS = ['w-full', 'w-11/12', 'w-full', 'w-3/4'];

/** Fixed by the layout, not by the data: one education card and one languages card. */
const BACKGROUND_CARD_COUNT = 2;

/**
 * Experience while the profile loads: the same frame as the real content (card classes, paddings, gaps), but
 * line counts are only APPROXIMATE, not measured per screen width like the hero and skills skeletons.
 * This section starts far below the first screen, so the profile has almost always arrived before it is
 * seen, and a shift outside the viewport hardly counts towards CLS (see .claude/rules/frontend.md).
 */
export function ExperienceSkeleton() {
  return (
    <div aria-hidden="true" className={EXPERIENCE_STACK_CLASS}>
      <div className={TIMELINE_WRAPPER_CLASS}>
        <ul className={TIMELINE_LIST_CLASS}>
          {/* Static list: the index is a stable, unique key here. */}
          {Array.from({ length: JOB_COUNT }, (_, jobIndex) => (
            <li key={jobIndex} className={TIMELINE_CARD_CLASS}>
              {/* Invisible text inside a bone: same line height as the real text. */}
              <span className={cn(JOB_TITLE_CLASS, SKELETON_BONE_CLASS, 'w-1/2')}>&nbsp;</span>
              <span className={cn(JOB_ORGANIZATION_CLASS, SKELETON_BONE_CLASS, 'w-1/3')}>
                &nbsp;
              </span>
              <span className={cn(JOB_HIGHLIGHTS_CLASS, 'flex list-none flex-col')}>
                {/* Static list with repeated widths: the index is a stable, unique key. */}
                {HIGHLIGHT_LINE_WIDTHS.map((widthClass, lineIndex) => (
                  <span
                    key={lineIndex}
                    className={cn(SKELETON_BONE_CLASS, 'my-[0.4em] h-[1em]', widthClass)}
                  />
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className={BACKGROUND_GRID_CLASS}>
        {Array.from({ length: BACKGROUND_CARD_COUNT }, (_, cardIndex) => (
          <div key={cardIndex} className={BACKGROUND_CARD_CLASS}>
            <span className={cn(BACKGROUND_LABEL_CLASS, SKELETON_BONE_CLASS, 'w-24')}>&nbsp;</span>
            <span className={cn('text-xl', SKELETON_BONE_CLASS, 'w-2/3')}>&nbsp;</span>
            <span className={cn(SKELETON_BONE_CLASS, 'w-1/2')}>&nbsp;</span>
          </div>
        ))}
      </div>
    </div>
  );
}
