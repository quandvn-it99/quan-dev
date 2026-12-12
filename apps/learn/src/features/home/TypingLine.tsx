import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GHOST_BUTTON_CLASS } from '../../components/ui/buttonClasses';
import { cn } from '../../lib/cn';
import { INITIAL_TYPING_STATE, nextTypingState } from './typingSteps';

// Order of the phrases; each one names a part of the app that exists (no listening or mock tests yet).
const PHRASE_KEYS = [
  'home.typing.phrases.cards',
  'home.typing.phrases.grammar',
  'home.typing.phrases.practice',
] as const;

/**
 * Line under the home title that types and deletes short phrases (prototype). It runs longer than 5 seconds, so it
 * has a pause button with a fixed name and aria-pressed (WCAG 2.2.2). Screen readers get all phrases once as plain
 * text instead of letters changing every 90ms. With reduced motion: the first phrase, still, and no button.
 */
export function TypingLine() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion() === true;
  // The state on screen and how long it stays before the next step.
  const [step, setStep] = useState({ state: INITIAL_TYPING_STATE, delayMs: 0 });
  const [isPaused, setIsPaused] = useState(false);
  const typing = step.state;
  const phrases = PHRASE_KEYS.map((key) => t(key));
  const phraseLengths = phrases.map((phrase) => phrase.length);
  // Joined to a string so the effect below only restarts when the phrases really change (language switch).
  const phraseLengthsKey = phraseLengths.join(',');

  useEffect(() => {
    if (shouldReduceMotion || isPaused) {
      return;
    }
    const lengths = phraseLengthsKey.split(',').map(Number);
    // One timer per step: when it fires the new step re-runs this effect, which starts the next timer.
    const timer = window.setTimeout(() => {
      setStep((previous) => nextTypingState(previous.state, lengths));
    }, step.delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [shouldReduceMotion, isPaused, phraseLengthsKey, step]);

  const currentPhrase = phrases[typing.phraseIndex] ?? phrases[0] ?? '';
  const visibleText = shouldReduceMotion
    ? (phrases[0] ?? '')
    : currentPhrase.slice(0, typing.visibleLength);

  return (
    <div className="mt-4 flex flex-col items-center gap-2">
      <p className="text-lg text-muted">
        <span className="sr-only">{phrases.join(' ')}</span>
        {/* min-h keeps the line from collapsing while the phrase is empty. */}
        <span
          aria-hidden="true"
          className={cn(
            'border-accent-cyan inline-block min-h-[1.55em] border-r-3 pr-1',
            !isPaused && 'motion-safe:animate-blink',
          )}
        >
          {visibleText}
        </span>
      </p>
      {!shouldReduceMotion && (
        <button
          type="button"
          aria-pressed={isPaused}
          onClick={() => {
            setIsPaused((previous) => !previous);
          }}
          className={cn(GHOST_BUTTON_CLASS, 'px-4 text-xs font-semibold')}
        >
          {t('home.typing.pause')}
        </button>
      )}
    </div>
  );
}
