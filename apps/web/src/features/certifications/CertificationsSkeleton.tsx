import { SKELETON_BONE_CLASS } from '../../components/ui/skeletonClasses';
import { cn } from '../../lib/cn';
import {
  CERTIFICATION_CARD_CLASS,
  CERTIFICATION_CODE_CLASS,
  CERTIFICATION_FOOTER_CLASS,
  CERTIFICATION_GRID_CLASS,
  CERTIFICATION_ICON_BOX_CLASS,
  CERTIFICATION_NAME_CLASS,
  CERTIFICATION_STATUS_CLASS,
  CERTIFICATION_TOP_ROW_CLASS,
} from './certificationClasses';

/** Today's content has 4 certifications (3 earned, 1 in preparation). */
const CERTIFICATION_COUNT = 4;

/**
 * Certifications while the profile loads: the same frame as the real cards (grid, card, icon box, paddings),
 * but only APPROXIMATE: one line per name and a date line in every card, no verification link, not measured
 * per screen width like the hero and skills skeletons. This section starts far below the first screen, so the
 * profile has almost always arrived before it is seen, and a shift outside the viewport hardly counts towards
 * CLS (see .claude/rules/frontend.md).
 */
export function CertificationsSkeleton() {
  return (
    <div aria-hidden="true" className={CERTIFICATION_GRID_CLASS}>
      {/* Static list: the index is a stable, unique key here. */}
      {Array.from({ length: CERTIFICATION_COUNT }, (_, index) => (
        <div key={index} className={CERTIFICATION_CARD_CLASS}>
          <div className={CERTIFICATION_TOP_ROW_CLASS}>
            <span className={cn(CERTIFICATION_ICON_BOX_CLASS, SKELETON_BONE_CLASS)} />
            {/* Invisible text inside a bone: same line height as the real text. */}
            <span className={cn(CERTIFICATION_CODE_CLASS, SKELETON_BONE_CLASS, 'w-16')}>
              &nbsp;
            </span>
          </div>
          <span className={cn(CERTIFICATION_NAME_CLASS, SKELETON_BONE_CLASS, 'w-4/5')}>&nbsp;</span>
          <div className={CERTIFICATION_FOOTER_CLASS}>
            <span className={cn(CERTIFICATION_STATUS_CLASS, SKELETON_BONE_CLASS, 'w-1/2')}>
              &nbsp;
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
