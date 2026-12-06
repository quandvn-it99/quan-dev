import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import { getInitials } from '../../lib/getInitials';
import { HERO_AVATAR_SIZE_CLASS } from './heroClasses';

// Where each floating tag sits around the avatar. Slots 1–2 hold hero.floatingTags, slot 3 the
// "Claude Certified ×N" count. Different durations and delays keep the tags from bobbing in sync.
const FLOATING_TAG_SLOTS = [
  { className: 'top-6 -left-6 text-accent-violet sm:-left-7', duration: '4s', delay: '0s' },
  // Sticks out 16px at most: the smallest side padding of the page (px-4), so it never passes the screen edge.
  { className: 'bottom-14 -right-4 text-accent-teal', duration: '5s', delay: '0.8s' },
  { className: '-bottom-2 left-7 text-accent-amber', duration: '4.5s', delay: '1.6s' },
] as const;

type HeroAvatarProps = {
  avatarUrl: string | null;
  fullName: string;
  displayName: string;
  floatingTags: readonly string[];
  /** Number of earned Claude certifications; 0 hides the third tag. */
  certifiedCount: number;
};

export function HeroAvatar({
  avatarUrl,
  fullName,
  displayName,
  floatingTags,
  certifiedCount,
}: HeroAvatarProps) {
  const { t } = useTranslation();

  const tagLabels = [
    floatingTags[0],
    floatingTags[1],
    certifiedCount > 0 ? t('hero.certifiedCount', { total: certifiedCount }) : undefined,
  ];

  return (
    <div className={cn('relative shrink-0', HERO_AVATAR_SIZE_CLASS)}>
      {/* Decorative layers behind the photo, back to front. All absolute (the layout never changes) and
          pointer-events-none (they never catch clicks); the hero section clips them sideways (overflow-x-clip).
          1. Still teal/violet/amber glow: 140% of the avatar (-20% on each side). Not rounded on purpose: its
             gradients are round already (see bg-avatar-glow in index.css). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[20%] bg-avatar-glow"
      />
      {/* 2. Soft light ring, 124% of the avatar, turning slower than the ring below. With reduced motion it
          stays still and keeps its gradient. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[12%] rounded-full bg-gradient-accent-conic avatar-ring-mask opacity-50 motion-safe:animate-spin-glow"
      />
      {/* 3. The rotating gradient ring: a full gradient disc, covered by the photo circle 6px inside it. Only
          layers 2 and 3 rotate; the photo circle below does not. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-gradient-accent-conic motion-safe:animate-spin-ring"
      />

      <div className="absolute inset-1.5 overflow-hidden rounded-full bg-surface">
        {avatarUrl === null ? (
          <div
            role="img"
            aria-label={fullName}
            className="flex size-full items-center justify-center"
          >
            <span
              aria-hidden="true"
              className="text-7xl font-bold tracking-tighter text-muted lg:text-8xl"
            >
              {getInitials(displayName)}
            </span>
          </div>
        ) : (
          // The first image a visitor sees (likely the Largest Contentful Paint): no lazy loading, and
          // fetchPriority="high" asks the browser to download it before other images.
          // 720×720 WebP: the photo is shown at most 312 CSS px (lg) and 244 px on a 375px phone, so 720 covers
          // 2× screens on desktop and 3× phones; a larger file would only slow the first screen down.
          <img
            src={avatarUrl}
            alt={t('hero.avatarAlt', { name: fullName })}
            width={720}
            height={720}
            fetchPriority="high"
            className="size-full object-cover"
          />
        )}
      </div>

      {/* Decorative: the same facts appear in the skills and certifications sections, and moving text is
          hard to read for screen reader users who also see the screen. */}
      <div aria-hidden="true">
        {FLOATING_TAG_SLOTS.map((slot, index) => {
          const label = tagLabels[index];
          if (label === undefined) {
            return null;
          }
          return (
            <span
              key={slot.className}
              style={{ animationDuration: slot.duration, animationDelay: slot.delay }}
              className={cn(
                'absolute rounded-xl border border-foreground/10 bg-surface/85 px-3 py-2 font-mono text-xs whitespace-nowrap backdrop-blur-md sm:px-4 sm:py-2.5 sm:text-sm',
                'motion-safe:animate-float',
                slot.className,
              )}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
