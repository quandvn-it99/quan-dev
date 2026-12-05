import { SKELETON_BONE_CLASS } from '../../components/ui/skeletonClasses';
import { cn } from '../../lib/cn';
import {
  CONTACT_BODY_CLASS,
  CONTACT_EMAIL_ROW_CLASS,
  CONTACT_LINK_LIST_CLASS,
  CONTACT_STATUS_CLASS,
} from './contactClasses';

/** Rough widths of today's LinkedIn, GitHub and Facebook buttons. */
const LINK_BONE_WIDTHS = ['w-36', 'w-32', 'w-36'] as const;

/**
 * Contact details while the profile loads: the same rows as the real content (email button, copy button, empty
 * status line, 3 link buttons), but only APPROXIMATE: bone widths are not measured per language or screen
 * width, and the copy button is assumed to exist (it is hidden without a Clipboard API). The heading and the
 * invitation are interface text, so they are already shown. This section is the last one on the page, so the
 * profile has almost always arrived before it is seen (see .claude/rules/frontend.md).
 */
export function ContactSkeleton() {
  return (
    <div aria-hidden="true" className={CONTACT_BODY_CLASS}>
      <div className={CONTACT_EMAIL_ROW_CLASS}>
        <span className={cn(SKELETON_BONE_CLASS, 'h-12 w-64 rounded-full')} />
        <span className={cn(SKELETON_BONE_CLASS, 'h-12 w-44 rounded-full')} />
        <span className={CONTACT_STATUS_CLASS} />
      </div>
      <div className={CONTACT_LINK_LIST_CLASS}>
        {/* Static list: the index is a stable, unique key here. */}
        {LINK_BONE_WIDTHS.map((width, index) => (
          <span key={index} className={cn(SKELETON_BONE_CLASS, 'h-12 rounded-full', width)} />
        ))}
      </div>
    </div>
  );
}
