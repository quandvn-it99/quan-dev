import { SKELETON_BONE_CLASS } from '../../components/ui/skeletonClasses';
import { cn } from '../../lib/cn';
import {
  SKILL_CARD_CLASS,
  SKILL_DESCRIPTION_CLASS,
  SKILL_GRID_CLASS,
  SKILL_ICON_BOX_CLASS,
  SKILL_TITLE_CLASS,
} from './skillClasses';

/** Today's content has 4 skill groups (backend, frontend, ai, other). */
const CARD_COUNT = 4;

// Description lines per card (the longest description of today's content, both languages): 2 on phones (1
// column), 3 at sm (2 narrow columns), 1 at lg (2 wide columns, text 13.5px from lg), 3 from xl (4 columns).
// Measured at 375, 640, 1024, 1060, 1100, 1150, 1279, 1280 and 1440px. Exception at lg: the EN "AI & Agents"
// card takes 2 lines below ~1100px (VI below ~1060px), so the 2nd row grows by one line there (below the first
// screen at those sizes). A shorter description (VI "Khác": 1 line at 375px) makes that card a little shorter
// than its bone.
const DESCRIPTION_LINE_WIDTHS = [
  'w-full',
  'w-11/12 lg:hidden xl:block',
  'hidden w-2/3 sm:block lg:hidden xl:block',
];

/**
 * Skill cards while the profile loads: grey blocks with the sizes of the real cards (same classes for the
 * card, icon box, title and description lines), so the section does not jump when the data arrives.
 * Assumes CARD_COUNT groups and the line counts above: update them when the content changes.
 */
export function SkillsSkeleton() {
  return (
    <ul aria-hidden="true" className={SKILL_GRID_CLASS}>
      {/* Static list: the index is a stable, unique key here. */}
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <li key={index} className={SKILL_CARD_CLASS}>
          <span className={cn(SKILL_ICON_BOX_CLASS, SKELETON_BONE_CLASS, 'rounded-[14px]')} />
          {/* One invisible line inside the bone: same height as the real title. */}
          <span className={cn(SKILL_TITLE_CLASS, SKELETON_BONE_CLASS, 'w-1/2')}>&nbsp;</span>
          {/* Each bar is one line: 1em bar + 0.35em above and below = the description's 1.7 line height. */}
          <span className={cn(SKILL_DESCRIPTION_CLASS, 'flex flex-col')}>
            {/* Static list: the index is a stable, unique key (widths may repeat). */}
            {DESCRIPTION_LINE_WIDTHS.map((widthClass, lineIndex) => (
              <span
                key={lineIndex}
                className={cn(SKELETON_BONE_CLASS, 'my-[0.35em] h-[1em]', widthClass)}
              />
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}
