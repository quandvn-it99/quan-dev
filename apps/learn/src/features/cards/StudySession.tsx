import { useEffect, useMemo, useReducer, useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { PRIMARY_BUTTON_CLASS } from '../../components/ui/buttonClasses';
import { ConfettiBurst } from '../../components/ui/ConfettiBurst';
import type { VocabularyWord } from '../../content/contentTypes';
import { cn } from '../../lib/cn';
import type { SrsRating } from '../../lib/srs';
import { CardsMessage } from './CardsMessage';
import { CardTransition } from './CardTransition';
import { Flashcard } from './Flashcard';
import {
  createSession,
  getLearnedCount,
  getRatingForKey,
  getSessionView,
  sessionReducer,
} from './flashcardSession';
import { MESSAGE_BUTTON_CLASS } from './messageButtonClass';
import { RatingBar } from './RatingBar';

type StudySessionProps = {
  /** Words of this session (the page already cut the list to the session size). */
  words: readonly VocabularyWord[];
  /** Epoch ms of the start: every card is due from this moment. */
  startedAt: number;
  onRestart: () => void;
};

/**
 * One sitting with the cards: the reducer (flashcardSession.ts) holds the state, this component turns it into a
 * screen and turns clicks and keys into actions. Nothing is saved yet (storage comes in task 9), so reloading the page
 * starts over.
 */
export function StudySession({ words, startedAt, onRestart }: StudySessionProps) {
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(sessionReducer, undefined, () =>
    createSession(
      words.map((word) => word.id),
      startedAt,
    ),
  );
  const flipButtonRef = useRef<HTMLButtonElement>(null);
  const messageHeadingRef = useRef<HTMLHeadingElement>(null);
  const wordsById = useMemo(() => new Map(words.map((word) => [word.id, word])), [words]);

  const view = getSessionView(state);
  // The card (and its flip button) is replaced by a message screen: move focus to its heading, so keyboard and
  // screen reader users are not dropped on <body>.
  useEffect(() => {
    if (view.status !== 'studying') {
      messageHeadingRef.current?.focus();
    }
  }, [view.status]);

  function flipCard() {
    dispatch({ type: 'flip', now: Date.now() });
  }

  function rateCard(rating: SrsRating) {
    dispatch({ type: 'rate', rating, now: Date.now() });
    // The rating buttons turn off for the next (face-up) card; keep keyboard focus on the flip button instead of
    // losing it to the page.
    flipButtonRef.current?.focus();
  }

  // Keyboard, only while focus is inside the study area (see the div below): Space/Enter turn the card, 1-4 rate it.
  // A focused button keeps its own Space/Enter (a click). Outside the area nothing is taken, so Space still scrolls.
  function handleStudyAreaKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // Holding a key must not flip the card over and over or rate a whole run of cards.
    if (event.repeat) {
      return;
    }
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const rating = getRatingForKey(event.key);
    if (rating) {
      // Face down: the digit does nothing at all (no rating, no focus change).
      if (state.isFlipped) {
        rateCard(rating);
      }
      return;
    }

    const isOnButton =
      event.target instanceof HTMLElement && event.target.closest('button') !== null;
    if ((event.key === ' ' || event.key === 'Enter') && !isOnButton) {
      event.preventDefault();
      flipCard();
    }
  }

  const learnedCount = getLearnedCount(state);
  const learnedPercent = state.cards.length > 0 ? (learnedCount / state.cards.length) * 100 : 0;
  // The sentence says the numbers; the bar under it is the same thing drawn, so it is hidden from screen readers.
  const progress = (
    <div className="mx-auto mt-6 max-w-xl">
      <p className="text-body-sm text-muted">
        {t('cards.progress', { learned: learnedCount, total: state.cards.length })}
      </p>
      <div aria-hidden="true" className="bg-surface-border mt-2 h-2.5 overflow-hidden rounded-full">
        <div
          className="from-accent-cyan to-accent-pink h-full rounded-full bg-linear-90 via-accent-violet motion-safe:transition-[width] motion-safe:duration-700"
          style={{ width: `${String(learnedPercent)}%` }}
        />
      </div>
    </div>
  );

  if (view.status === 'complete') {
    return (
      <>
        {progress}
        {/* Fires once when the session becomes complete (mount); nothing with reduced motion. */}
        <ConfettiBurst />
        <CardsMessage
          headingRef={messageHeadingRef}
          title={t('cards.complete.title')}
          description={t('cards.complete.description')}
          detail={t('cards.complete.summary', {
            learned: learnedCount,
            answers: state.answerCount,
          })}
        >
          <button type="button" onClick={onRestart} className={MESSAGE_BUTTON_CLASS}>
            {t('cards.complete.restart')}
          </button>
        </CardsMessage>
      </>
    );
  }

  if (view.status === 'waiting') {
    return (
      <>
        {progress}
        <CardsMessage
          headingRef={messageHeadingRef}
          title={t('cards.waiting.title')}
          description={t('cards.waiting.description')}
        >
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'studyEarly', now: Date.now() });
            }}
            className={MESSAGE_BUTTON_CLASS}
          >
            {t('cards.waiting.studyNow')}
          </button>
        </CardsMessage>
      </>
    );
  }

  const word = wordsById.get(view.card.cardId);
  if (!word) {
    // Cannot happen: every card was created from one of `words`. Showing nothing beats a crash on a stale id.
    return null;
  }

  return (
    <>
      {progress}
      {/* The study area: shortcuts work while focus is inside it. tabIndex -1 lets a click on the card put focus here
          (it is not a tab stop), so keys reach onKeyDown even when no button has focus. */}
      <div
        role="group"
        aria-label={t('cards.studyArea')}
        tabIndex={-1}
        onKeyDown={handleStudyAreaKeyDown}
        className="mx-auto mt-6 max-w-xl space-y-5 focus:outline-none"
      >
        {/* Polite live region: the new word is read out when the next card comes. */}
        <div aria-live="polite">
          <CardTransition cardId={view.card.cardId}>
            <Flashcard word={word} isFlipped={state.isFlipped} />
          </CardTransition>
        </div>

        <button
          ref={flipButtonRef}
          type="button"
          aria-keyshortcuts="Space"
          onClick={flipCard}
          className={cn(PRIMARY_BUTTON_CLASS, 'flex w-full')}
        >
          {state.isFlipped ? t('cards.flip.showWord') : t('cards.flip.showAnswer')}
        </button>

        <RatingBar isEnabled={state.isFlipped} onRate={rateCard} />

        <p className="text-center text-body-sm text-muted">
          {state.isFlipped ? t('cards.rateHint') : t('cards.flipHint')}
        </p>
      </div>
    </>
  );
}
