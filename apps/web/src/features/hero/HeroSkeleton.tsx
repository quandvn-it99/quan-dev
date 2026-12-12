import { useTranslation } from 'react-i18next';
import { SKELETON_BONE_CLASS } from '../../components/ui/skeletonClasses';
import { cn } from '../../lib/cn';
import {
  HERO_AVATAR_SIZE_CLASS,
  HERO_BIO_CLASS,
  HERO_TEXT_COLUMN_CLASS,
  HERO_TITLE_CLASS,
  HERO_TITLE_ID,
} from './heroClasses';

const BIO_LINE_WIDTHS = ['w-full', 'w-full', 'w-11/12', 'w-full sm:hidden', 'w-1/2 sm:hidden'];

// Widths of today's EN details (160, 286, 210px; the default language, so the one a first visit loads). They
// set where the row wraps: 712px with the gaps. VI is narrower (168, 244, 210px = 678px), so with a column of
// 678–712px (about 1100–1140px and 730–760px screens) the VI row stays on one line while the bars wrap.
const DETAIL_WIDTHS = ['w-40', 'w-72', 'w-52'];

/**
 * Hero while the profile loads: grey blocks with the sizes of the real content (badge, name, headline,
 * bio, buttons, details, avatar), so nothing below moves when the data arrives.
 * The <h1> is already there with the greeting, so the page always has exactly one.
 *
 * Assumes today's content: the open-to-work badge is shown (isOpenToWork: true) and there are 2 buttons
 * (cvUrl: null). Adding a CV file (3rd button) or hiding the badge makes the layout jump: update the
 * badge and button blocks below at the same time.
 */
export function HeroSkeleton() {
  const { t } = useTranslation();

  return (
    <>
      <div className={HERO_TEXT_COLUMN_CLASS}>
        {/* Same border, padding and font size as the badge, with one invisible line: identical height. */}
        <div
          aria-hidden="true"
          className={cn(
            SKELETON_BONE_CLASS,
            'w-56 rounded-full border border-transparent py-2 text-sm',
          )}
        >
          &nbsp;
        </div>
        <h1 id={HERO_TITLE_ID} className={HERO_TITLE_CLASS}>
          {t('hero.greeting')}
          <span
            aria-hidden="true"
            className={cn(SKELETON_BONE_CLASS, 'block h-[1.1em] w-[5.5em]')}
          />
        </h1>
        {/* Headline: one line of text-base / sm:text-lg mono. Same text classes and a 1lh bar, so it follows
            the line height when the text sizes change (smaller from lg, packages/ui/layout.css). */}
        <div
          aria-hidden="true"
          className={cn(
            SKELETON_BONE_CLASS,
            'h-[1lh] w-72 max-w-full font-mono text-base sm:text-lg',
          )}
        />
        {/* Bio: 5 lines at 375px, 3 from sm (measured with today's bio in both languages). Each bar is one
            line: 1em bar + 0.325em above and below = the bio's 1.65 line height. */}
        <div aria-hidden="true" className={cn(HERO_BIO_CLASS, 'flex flex-col')}>
          {/* Static list with repeated widths: the index is a stable, unique key here. */}
          {BIO_LINE_WIDTHS.map((widthClass, index) => (
            <span
              key={index}
              className={cn(SKELETON_BONE_CLASS, 'my-[0.325em] h-[1em]', widthClass)}
            />
          ))}
        </div>
        <div aria-hidden="true" className="flex flex-wrap gap-3">
          <div className={cn(SKELETON_BONE_CLASS, 'h-14 w-44 rounded-full')} />
          <div className={cn(SKELETON_BONE_CLASS, 'h-14 w-36 rounded-full')} />
        </div>
        {/* Details: same list layout as the real one (44px rows, same gaps), with bars about as wide as the
            location, experience and email, so they wrap the same way: 3 rows at 375px, 1 row at lg. */}
        <ul aria-hidden="true" className="flex flex-wrap items-center gap-x-7">
          {DETAIL_WIDTHS.map((widthClass) => (
            <li key={widthClass} className="flex min-h-11 items-center">
              <span className={cn(SKELETON_BONE_CLASS, 'h-4', widthClass)} />
            </li>
          ))}
        </ul>
      </div>

      <div aria-hidden="true" className="flex justify-center">
        <div
          className={cn(
            HERO_AVATAR_SIZE_CLASS,
            'rounded-full border-[6px] border-foreground/8 bg-surface motion-safe:animate-pulse',
          )}
        />
      </div>
    </>
  );
}
