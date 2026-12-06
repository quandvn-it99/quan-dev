import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { SKELETON_BONE_CLASS } from '../../components/ui/skeletonClasses';
import { useProfile } from '../../hooks/useProfile';
import { cn } from '../../lib/cn';
import { MARQUEE_STRIP_CLASS } from './skillClasses';

/**
 * Copies of the list on the moving track: 1 read by screen readers + 5 aria-hidden.
 * - Must be EVEN: the track moves by exactly -50%, which only lines a copy up with the start when each half
 *   holds the same whole number of copies.
 * - Half the track (3 copies) must be wider than the widest screen, or a gap shows at the right edge just
 *   before the loop restarts: one copy of today's 7 techs is about 1200px, 3 copies (~3600px) cover a
 *   2560px screen. Fewer or shorter techs (content from the API in Phase 3+) need more copies.
 */
const COPY_COUNT = 6;

/**
 * Full-width strip of tech names scrolling sideways, between the hero and the skills section.
 *
 * - Moves only when motion is allowed (motion-safe:). With reduced motion it is one still list that wraps
 *   onto several lines, without the copies and without the pause button.
 * - Pause button (WCAG 2.2.2: moving content that lasts more than 5 seconds needs a way to stop it); the strip
 *   also stops while the pointer is over the moving names (not over the button).
 * - Loading: an empty strip with the height of the moving strip (one line). With reduced motion the still
 *   list wraps (about 5 lines at 375px), so the strip grows once the profile arrives. Error: nothing (the
 *   skills section shows the message). No tech in the profile: nothing either.
 */
export function TechMarquee() {
  const profileState = useProfile();

  if (profileState.status === 'error') {
    return null;
  }

  if (profileState.status === 'loading') {
    return (
      <div aria-hidden="true" className={cn(MARQUEE_STRIP_CLASS, 'flex justify-center px-4')}>
        {/* One invisible text line inside the bone: same height as the real strip. */}
        <span className={cn(SKELETON_BONE_CLASS, 'w-full max-w-3xl')}>&nbsp;</span>
      </div>
    );
  }

  // No tech: no strip at all (an empty moving strip with a pause button would be noise).
  if (profileState.profile.techStack.length === 0) {
    return null;
  }

  return <TechStrip techStack={profileState.profile.techStack} />;
}

type TechStripProps = {
  techStack: string[];
};

function TechStrip({ techStack }: TechStripProps) {
  const { t } = useTranslation();
  const [isPaused, setIsPaused] = useState(false);

  function handlePauseToggle() {
    setIsPaused((wasPaused) => !wasPaused);
  }

  return (
    // The track pauses in two cases, both written with extra variants after motion-safe: so they come after
    // motion-safe:animate-marquee in the CSS (a play-state utility with no variant would come before it and be
    // reset by its `animation` shorthand):
    // - the pause button is pressed: data-paused on this group, read by group-data-paused on the track;
    // - the pointer is over the track itself (hover on the track, not group-hover): the button area is a
    //   sibling of the track, so pointing at the button never holds the strip paused.
    // No focus-based pause: nothing inside the track takes focus, and the button already meets WCAG 2.2.2.
    // A group-hover or group-focus-within would also keep the strip paused after clicking "play", because
    // the button still has the pointer and the focus.
    <div
      data-paused={isPaused ? '' : undefined}
      className={cn(MARQUEE_STRIP_CLASS, 'group text-muted')}
    >
      {/* No gap between the copies and none inside them: the spacing is padding on each item, so every copy
          has the same width and moving by exactly -50% lines the next copy up with no jump. */}
      <div
        className={cn(
          'flex justify-center px-4 motion-safe:w-max motion-safe:justify-start motion-safe:px-0',
          'motion-safe:animate-marquee motion-safe:group-data-paused:[animation-play-state:paused] motion-safe:hover:[animation-play-state:paused]',
        )}
      >
        {Array.from({ length: COPY_COUNT }, (_, copyIndex) => {
          const isCopy = copyIndex > 0;

          return (
            <ul
              // Static list of copies that never reorders: the index is a stable, unique key.
              key={copyIndex}
              role="list"
              aria-label={isCopy ? undefined : t('skills.techStackLabel')}
              aria-hidden={isCopy ? 'true' : undefined}
              className={cn(
                'flex flex-wrap justify-center gap-y-3 motion-safe:flex-nowrap',
                isCopy && 'hidden motion-safe:flex',
              )}
            >
              {techStack.map((tech, index) => (
                // Names may repeat across copies, so the position is the key (static list).
                <li
                  key={index}
                  className="flex shrink-0 items-center px-scaled-7 whitespace-nowrap"
                >
                  {tech}
                  <span aria-hidden="true" className="ml-3 text-accent-teal">
                    ✦
                  </span>
                </li>
              ))}
            </ul>
          );
        })}
      </div>

      {/* Solid background with a fade on its left, so the moving names slide under the button, never over it. */}
      <div className="absolute inset-y-0 right-0 hidden motion-safe:flex">
        <span aria-hidden="true" className="w-12 bg-linear-to-l from-background to-transparent" />
        <div className="flex items-center bg-background pr-2 sm:pr-4">
          <button
            type="button"
            aria-label={t('skills.pauseMarquee')}
            aria-pressed={isPaused}
            onClick={handlePauseToggle}
            className={cn(
              'flex size-11 cursor-pointer items-center justify-center rounded-full border border-foreground/12 text-muted transition-colors hover:text-foreground',
              FOCUS_RING_CLASS,
            )}
          >
            {isPaused ? (
              <Play aria-hidden="true" className="size-4" />
            ) : (
              <Pause aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
