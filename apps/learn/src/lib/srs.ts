// Spaced repetition (SRS) for flashcards: pure functions, no clock and no storage inside.
// The caller passes `now` (epoch milliseconds), so tests pin time the way a C# service takes an injected clock.
//
// Schedule (agreed for task 5, close to Anki):
// - A new card goes through short learning steps inside the session: 1 minute, then 10 minutes.
// - After the last step it "graduates" into review intervals of 1, 3, 7, 14, 30 days.
// - Forgetting a card (again) always sends it back to the first learning step.

/** The four answers on a card, in button order: Quên / Khó / Được / Dễ. */
export const SRS_RATINGS = ['again', 'hard', 'good', 'easy'] as const;
export type SrsRating = (typeof SRS_RATINGS)[number];

/** `learning`: short steps in minutes. `review`: long intervals in days. */
export const SRS_PHASES = ['learning', 'review'] as const;
export type SrsPhase = (typeof SRS_PHASES)[number];

export const LEARNING_STEPS_MINUTES = [1, 10] as const;
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const;

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export type SrsCard = {
  /** Id of the content item, e.g. `vocab-family` from `vocabulary.json`. */
  cardId: string;
  phase: SrsPhase;
  /** Index into `LEARNING_STEPS_MINUTES` (learning) or `REVIEW_INTERVALS_DAYS` (review). */
  stepIndex: number;
  /** When the card is next due, epoch milliseconds. */
  dueAt: number;
  /** How many times the card was forgotten after graduating. */
  lapses: number;
};

/** A card seen for the first time: first learning step, due right away. */
export function createSrsCard(cardId: string, now: number): SrsCard {
  return { cardId, phase: 'learning', stepIndex: 0, dueAt: now, lapses: 0 };
}

function toLearningStep(card: SrsCard, stepIndex: number, now: number): SrsCard {
  const lastIndex = LEARNING_STEPS_MINUTES.length - 1;
  const clampedIndex = Math.min(Math.max(stepIndex, 0), lastIndex);
  // clampedIndex is always in range; the fallback only satisfies noUncheckedIndexedAccess.
  const minutes = LEARNING_STEPS_MINUTES[clampedIndex] ?? LEARNING_STEPS_MINUTES[0];
  return { ...card, phase: 'learning', stepIndex: clampedIndex, dueAt: now + minutes * MINUTE_MS };
}

function toReviewInterval(card: SrsCard, stepIndex: number, now: number): SrsCard {
  const lastIndex = REVIEW_INTERVALS_DAYS.length - 1;
  const clampedIndex = Math.min(Math.max(stepIndex, 0), lastIndex);
  // clampedIndex is always in range; the fallback only satisfies noUncheckedIndexedAccess.
  const days = REVIEW_INTERVALS_DAYS[clampedIndex] ?? REVIEW_INTERVALS_DAYS[0];
  return { ...card, phase: 'review', stepIndex: clampedIndex, dueAt: now + days * DAY_MS };
}

function rateLearningCard(card: SrsCard, rating: SrsRating, now: number): SrsCard {
  switch (rating) {
    case 'again':
      return toLearningStep(card, 0, now);
    case 'hard':
      return toLearningStep(card, card.stepIndex, now);
    case 'good': {
      const nextStep = card.stepIndex + 1;
      return nextStep < LEARNING_STEPS_MINUTES.length
        ? toLearningStep(card, nextStep, now)
        : toReviewInterval(card, 0, now);
    }
    case 'easy':
      // Skips the remaining steps and the first interval: 3 days.
      return toReviewInterval(card, 1, now);
  }
}

function rateReviewCard(card: SrsCard, rating: SrsRating, now: number): SrsCard {
  switch (rating) {
    case 'again':
      return toLearningStep({ ...card, lapses: card.lapses + 1 }, 0, now);
    case 'hard':
      return toReviewInterval(card, card.stepIndex, now);
    case 'good':
      return toReviewInterval(card, card.stepIndex + 1, now);
    case 'easy':
      return toReviewInterval(card, card.stepIndex + 2, now);
  }
}

/**
 * Applies one rating and returns the new card state; `dueAt` of the result is the next review time.
 * The input card is not changed.
 */
export function rateSrsCard(card: SrsCard, rating: SrsRating, now: number): SrsCard {
  return card.phase === 'learning'
    ? rateLearningCard(card, rating, now)
    : rateReviewCard(card, rating, now);
}

/** Cards due at `now` (dueAt <= now), most overdue first; equal times keep the input order. */
export function getDueCards(cards: readonly SrsCard[], now: number): SrsCard[] {
  return cards
    .filter((card) => card.dueAt <= now)
    .sort((first, second) => first.dueAt - second.dueAt);
}
