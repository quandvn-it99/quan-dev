import { ArrowRight, Download, RotateCw } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { SECTION_ID } from '../../content/navigation';
import type { ProfileResponse } from '../../content/profileTypes';
import { useProfile } from '../../hooks/useProfile';
import { cn } from '../../lib/cn';
import { formatExperienceDuration } from '../../lib/formatExperienceDuration';
import { getExperienceDuration } from '../../lib/getExperienceDuration';
import { HeroAvatar } from './HeroAvatar';
import {
  FADE_UP_CLASS,
  HERO_BIO_CLASS,
  HERO_CONTAINER_CLASS,
  HERO_SECTION_CLASS,
  HERO_TEXT_COLUMN_CLASS,
  HERO_TITLE_CLASS,
  HERO_TITLE_ID,
} from './heroClasses';
import { HeroSkeleton } from './HeroSkeleton';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-teal';

// Lifts on hover only when motion is allowed.
const BUTTON_BASE_CLASS = cn(
  'inline-flex min-h-14 items-center gap-2 rounded-full px-5 text-base motion-safe:transition-[translate,box-shadow] motion-safe:hover:-translate-y-0.5 sm:px-7',
  FOCUS_RING_CLASS,
);
const PRIMARY_BUTTON_CLASS = cn(
  BUTTON_BASE_CLASS,
  'bg-accent-teal font-bold text-background hover:shadow-lg hover:shadow-accent-teal/30',
);
const SECONDARY_BUTTON_CLASS = cn(
  BUTTON_BASE_CLASS,
  'border border-foreground/18 bg-foreground/4 font-semibold text-foreground hover:bg-foreground/8',
);

/** Staggers the page-load animation; ignored when motion-safe: does not apply. */
function delayStyle(seconds: number): CSSProperties {
  return { animationDelay: `${String(seconds)}s` };
}

/** First section of the page: who I am, what I do, and the main calls to action. Holds the page's only <h1>. */
export function HeroSection() {
  const { t } = useTranslation();
  const profileState = useProfile();

  return (
    <section id={SECTION_ID.top} aria-labelledby={HERO_TITLE_ID} className={HERO_SECTION_CLASS}>
      {/* Live region that is always in the DOM, so screen readers notice when its text changes (a region
          added together with its text is often not announced). Only the text inside changes. */}
      <p role="status" className="sr-only">
        {profileState.status === 'loading' ? t('hero.loading') : ''}
      </p>
      <div className={HERO_CONTAINER_CLASS}>
        {profileState.status === 'loading' && <HeroSkeleton />}
        {profileState.status === 'error' && <HeroError />}
        {profileState.status === 'success' && <HeroDetails profile={profileState.profile} />}
      </div>
    </section>
  );
}

type HeroDetailsProps = {
  profile: ProfileResponse;
};

function HeroDetails({ profile }: HeroDetailsProps) {
  const { t } = useTranslation();
  const { hero, contact } = profile;

  const experienceDuration = getExperienceDuration(profile.experience);
  const certifiedCount = profile.certifications.filter(
    (certification) => certification.earnedDate !== null,
  ).length;

  return (
    <>
      <div className={HERO_TEXT_COLUMN_CLASS}>
        {hero.isOpenToWork && (
          <p
            style={delayStyle(0.1)}
            className={cn(
              'inline-flex items-center gap-2.5 self-start rounded-full border border-accent-green/30 bg-accent-green/8 px-4 py-2 text-sm text-accent-green',
              FADE_UP_CLASS,
            )}
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-accent-green motion-safe:animate-pulse-ring"
            />
            {t('hero.openToWork')}
          </p>
        )}

        <h1
          id={HERO_TITLE_ID}
          style={delayStyle(0.2)}
          className={cn(HERO_TITLE_CLASS, FADE_UP_CLASS)}
        >
          {t('hero.greeting')}{' '}
          <span className="block text-gradient-accent motion-safe:animate-shine">
            {hero.displayName}
          </span>
        </h1>

        <p
          style={delayStyle(0.35)}
          className={cn('font-mono text-base text-accent-teal sm:text-lg', FADE_UP_CLASS)}
        >
          <span aria-hidden="true">&gt; </span>
          {hero.headline}
          {/* Terminal-style cursor after the headline. */}
          <span
            aria-hidden="true"
            className="ml-1.5 inline-block h-5 w-2.5 bg-accent-teal align-middle motion-safe:animate-blink"
          />
        </p>

        <p
          style={delayStyle(0.45)}
          className={cn(HERO_BIO_CLASS, 'text-foreground/80', FADE_UP_CLASS)}
        >
          {hero.bio}
        </p>

        <div style={delayStyle(0.55)} className={cn('flex flex-wrap gap-3', FADE_UP_CLASS)}>
          <a href={`#${SECTION_ID.projects}`} className={PRIMARY_BUTTON_CLASS}>
            {t('hero.viewProjects')}
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
          <a href={`#${SECTION_ID.contact}`} className={SECONDARY_BUTTON_CLASS}>
            {t('hero.contact')}
          </a>
          {hero.cvUrl !== null && (
            <a href={hero.cvUrl} download className={SECONDARY_BUTTON_CLASS}>
              <Download aria-hidden="true" className="size-4" />
              {t('hero.downloadCv')}
            </a>
          )}
        </div>

        <ul
          style={delayStyle(0.65)}
          className={cn(
            'flex flex-wrap items-center gap-x-7 font-mono text-sm text-muted',
            FADE_UP_CLASS,
          )}
        >
          <li className="flex min-h-11 items-center">
            <span aria-hidden="true">//&nbsp;</span>
            {hero.location}
          </li>
          {experienceDuration !== null && (
            <li className="flex min-h-11 items-center">
              <span aria-hidden="true">//&nbsp;</span>
              {t('hero.experience', { duration: formatExperienceDuration(experienceDuration, t) })}
            </li>
          )}
          <li className="flex min-h-11 items-center">
            <span aria-hidden="true">//&nbsp;</span>
            <a
              href={`mailto:${contact.email}`}
              className={cn(
                'flex min-h-11 items-center rounded-md transition-colors hover:text-accent-teal',
                FOCUS_RING_CLASS,
              )}
            >
              {contact.email}
            </a>
          </li>
        </ul>
      </div>

      <div style={delayStyle(0.3)} className={cn('flex justify-center', FADE_UP_CLASS)}>
        <HeroAvatar
          avatarUrl={hero.avatarUrl}
          fullName={hero.fullName}
          displayName={hero.displayName}
          floatingTags={hero.floatingTags}
          certifiedCount={certifiedCount}
        />
      </div>
    </>
  );
}

function HeroError() {
  const { t } = useTranslation();

  function handleReload() {
    window.location.reload();
  }

  return (
    <div className={HERO_TEXT_COLUMN_CLASS}>
      <h1 id={HERO_TITLE_ID} className={HERO_TITLE_CLASS}>
        {t('hero.greeting')}{' '}
        <span className="block text-gradient-accent">{t('hero.fallbackName')}</span>
      </h1>
      {/* role="alert": screen readers announce the problem as soon as it appears. */}
      <p role="alert" className={cn(HERO_BIO_CLASS, 'text-foreground/80')}>
        {t('hero.loadError')}
      </p>
      <button
        type="button"
        onClick={handleReload}
        className={cn(SECONDARY_BUTTON_CLASS, 'cursor-pointer self-start')}
      >
        <RotateCw aria-hidden="true" className="size-4" />
        {t('hero.reload')}
      </button>
    </div>
  );
}
