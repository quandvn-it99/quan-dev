import { useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CARD_CLASS, CARD_HOVER_CLASS } from '../../components/ui/cardClasses';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { cn } from '../../lib/cn';
import { getDailyTipKey, HOME_FEATURES } from './homeFeatures';
import { TypingLine } from './TypingLine';

// The spotlight of a card (card-spotlight in index.css) follows the mouse through two CSS variables.
function handleCardMouseMove(event: MouseEvent<HTMLAnchorElement>) {
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--spotlight-x', `${String(event.clientX - box.left)}px`);
  card.style.setProperty('--spotlight-y', `${String(event.clientY - box.top)}px`);
}

/**
 * Home page (prototype): gradient title, typing line, tip of the day and one glass card per tab. The rings and the
 * streak of the prototype need saved statistics: they come with storage in task 9.
 */
export function HomePage() {
  const { t } = useTranslation();
  // Read once when the page opens; the tip changes the next day.
  const [tipKey] = useState(() => getDailyTipKey(Date.now()));

  return (
    <>
      <div className="motion-safe:animate-rise pt-6 pb-2 text-center">
        <h1 className="text-display font-black tracking-tight">
          {/* The first part on its own line with moving gradient. The space between the two parts stays in the text,
              so the heading still reads as one sentence. Two keys instead of <Trans>, which would add ~12 kB to the
              main chunk for one styled word group. */}
          <span className="text-gradient block motion-safe:animate-shine">
            {t('home.title.highlight')}
          </span>{' '}
          {t('home.title.rest')}
        </h1>
        <TypingLine />
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{t('home.description')}</p>
      </div>

      <section
        aria-labelledby="daily-tip-title"
        className={cn(
          CARD_CLASS,
          'p-card shadow-glow motion-safe:animate-rise mx-auto mt-10 max-w-2xl text-center motion-safe:[animation-delay:70ms]',
        )}
      >
        <h2 id="daily-tip-title" className="text-lg font-bold">
          <span aria-hidden="true">💡 </span>
          {t('home.tip.title')}
        </h2>
        <p className="mt-2 text-muted italic">{t(tipKey)}</p>
      </section>

      <ul
        role="list"
        className="motion-safe:animate-rise mt-10 grid gap-4.5 motion-safe:[animation-delay:140ms] sm:grid-cols-2 xl:grid-cols-4"
      >
        {HOME_FEATURES.map((feature) => (
          <li key={feature.path}>
            <Link
              to={feature.path}
              onMouseMove={handleCardMouseMove}
              className={cn(
                CARD_CLASS,
                CARD_HOVER_CLASS,
                'group card-spotlight p-card block h-full',
                FOCUS_RING_CLASS,
              )}
            >
              {/* Above the spotlight layer (::before). */}
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="inline-block text-4xl transition-transform duration-500 ease-[cubic-bezier(0.3,1.6,0.5,1)] motion-safe:group-hover:scale-120 motion-safe:group-hover:-rotate-12"
                >
                  {feature.emoji}
                </span>
                <h2 className="mt-2.5 text-lg font-bold">{t(feature.titleKey)}</h2>
                <p className="mt-1 text-body-sm text-muted">{t(feature.descriptionKey)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
