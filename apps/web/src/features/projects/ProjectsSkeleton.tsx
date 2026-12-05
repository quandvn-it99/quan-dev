import { SKELETON_BONE_CLASS } from '../../components/ui/skeletonClasses';
import { cn } from '../../lib/cn';
import {
  PROJECT_BODY_CLASS,
  PROJECT_CARD_CLASS,
  PROJECT_DESCRIPTION_CLASS,
  PROJECT_GRID_CLASS,
  PROJECT_MEDIA_CLASS,
  PROJECT_NAME_CLASS,
  PROJECT_TECH_CLASS,
} from './projectClasses';

/** Today's content has 3 projects (Om Mani, HTien Media, grocery POS). */
const PROJECT_COUNT = 3;

/** 2 description lines: roughly the longer descriptions at desktop width; they wrap to more on phones. */
const DESCRIPTION_LINE_WIDTHS = ['w-full', 'w-4/5'];

/**
 * Projects while the profile loads: the same frame as the real cards (grid, card, banner height, paddings),
 * but line counts are only APPROXIMATE, not measured per screen width like the hero and skills skeletons.
 * This section starts far below the first screen, so the profile has almost always arrived before it is
 * seen, and a shift outside the viewport hardly counts towards CLS (see .claude/rules/frontend.md).
 */
export function ProjectsSkeleton() {
  return (
    <div aria-hidden="true" className={PROJECT_GRID_CLASS}>
      {/* Static list: the index is a stable, unique key here. */}
      {Array.from({ length: PROJECT_COUNT }, (_, projectIndex) => (
        <div key={projectIndex} className={PROJECT_CARD_CLASS}>
          {/* Square corners: the card's overflow-hidden already rounds the top ones. */}
          <span className={cn(PROJECT_MEDIA_CLASS, SKELETON_BONE_CLASS, 'block rounded-none')} />
          <div className={PROJECT_BODY_CLASS}>
            {/* Invisible text inside a bone: same line height as the real text. */}
            <span className={cn(PROJECT_NAME_CLASS, SKELETON_BONE_CLASS, 'w-1/2')}>&nbsp;</span>
            <span className={cn(PROJECT_DESCRIPTION_CLASS, 'flex flex-col')}>
              {/* Static list with distinct widths: the index is a stable, unique key. */}
              {DESCRIPTION_LINE_WIDTHS.map((widthClass, lineIndex) => (
                <span
                  key={lineIndex}
                  className={cn(SKELETON_BONE_CLASS, 'my-[0.35em] h-[1em]', widthClass)}
                />
              ))}
            </span>
            <span className={cn(PROJECT_TECH_CLASS, SKELETON_BONE_CLASS, 'w-2/3')}>&nbsp;</span>
          </div>
        </div>
      ))}
    </div>
  );
}
