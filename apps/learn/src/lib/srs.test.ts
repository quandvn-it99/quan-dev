import { describe, expect, it } from 'vitest';
import {
  createSrsCard,
  getDueCards,
  LEARNING_STEPS_MINUTES,
  rateSrsCard,
  REVIEW_INTERVALS_DAYS,
  type SrsCard,
  type SrsRating,
} from './srs';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const NOW = Date.UTC(2026, 11, 12, 9, 0, 0);

function rateMany(card: SrsCard, ratings: readonly SrsRating[], now: number): SrsCard {
  return ratings.reduce((current, rating) => rateSrsCard(current, rating, now), card);
}

function reviewCard(stepIndex: number, lapses = 0): SrsCard {
  return { cardId: 'vocab-family', phase: 'review', stepIndex, dueAt: NOW, lapses };
}

describe('schedule constants', () => {
  it('uses the agreed learning steps and review intervals', () => {
    expect(LEARNING_STEPS_MINUTES).toEqual([1, 10]);
    expect(REVIEW_INTERVALS_DAYS).toEqual([1, 3, 7, 14, 30]);
  });
});

describe('createSrsCard', () => {
  it('starts at the first learning step and is due right away', () => {
    expect(createSrsCard('vocab-family', NOW)).toEqual({
      cardId: 'vocab-family',
      phase: 'learning',
      stepIndex: 0,
      dueAt: NOW,
      lapses: 0,
    });
  });
});

describe('rateSrsCard – learning steps', () => {
  const newCard = createSrsCard('vocab-family', NOW);

  it('good on step 1 moves to step 2, due in 10 minutes', () => {
    expect(rateSrsCard(newCard, 'good', NOW)).toMatchObject({
      phase: 'learning',
      stepIndex: 1,
      dueAt: NOW + 10 * MINUTE_MS,
    });
  });

  it('good on the last step graduates to review, due in 1 day', () => {
    const lastStep = rateSrsCard(newCard, 'good', NOW);
    expect(rateSrsCard(lastStep, 'good', NOW)).toMatchObject({
      phase: 'review',
      stepIndex: 0,
      dueAt: NOW + DAY_MS,
    });
  });

  it('hard repeats the current step', () => {
    expect(rateSrsCard(newCard, 'hard', NOW)).toMatchObject({
      phase: 'learning',
      stepIndex: 0,
      dueAt: NOW + MINUTE_MS,
    });
    const lastStep = rateSrsCard(newCard, 'good', NOW);
    expect(rateSrsCard(lastStep, 'hard', NOW)).toMatchObject({
      phase: 'learning',
      stepIndex: 1,
      dueAt: NOW + 10 * MINUTE_MS,
    });
  });

  it('again goes back to the first step, due in 1 minute', () => {
    const lastStep = rateSrsCard(newCard, 'good', NOW);
    expect(rateSrsCard(lastStep, 'again', NOW)).toMatchObject({
      phase: 'learning',
      stepIndex: 0,
      dueAt: NOW + MINUTE_MS,
      lapses: 0,
    });
  });

  it('easy skips the steps and the first interval, due in 3 days', () => {
    expect(rateSrsCard(newCard, 'easy', NOW)).toMatchObject({
      phase: 'review',
      stepIndex: 1,
      dueAt: NOW + 3 * DAY_MS,
    });
  });

  it('clamps an out-of-range step so stepIndex and dueAt match', () => {
    const tooHigh: SrsCard = { ...createSrsCard('vocab-family', NOW), stepIndex: 5 };
    // hard keeps the clamped current step: the last learning step, 10 minutes.
    expect(rateSrsCard(tooHigh, 'hard', NOW)).toMatchObject({
      phase: 'learning',
      stepIndex: LEARNING_STEPS_MINUTES.length - 1,
      dueAt: NOW + 10 * MINUTE_MS,
    });
    const negative: SrsCard = { ...createSrsCard('vocab-family', NOW), stepIndex: -3 };
    expect(rateSrsCard(negative, 'hard', NOW)).toMatchObject({
      stepIndex: 0,
      dueAt: NOW + MINUTE_MS,
    });
  });

  it('does not change the input card', () => {
    const before = { ...newCard };
    rateSrsCard(newCard, 'good', NOW);
    expect(newCard).toEqual(before);
  });
});

describe('rateSrsCard – review intervals', () => {
  it('good walks through 1, 3, 7, 14, 30 days and stays at 30', () => {
    const graduated = rateMany(createSrsCard('vocab-family', NOW), ['good', 'good'], NOW);
    expect(graduated.dueAt - NOW).toBe(DAY_MS);

    const stepIndexes: number[] = [];
    let card = graduated;
    for (let review = 0; review < 5; review += 1) {
      card = rateSrsCard(card, 'good', card.dueAt);
      stepIndexes.push(card.stepIndex);
    }
    expect(stepIndexes.map((index) => REVIEW_INTERVALS_DAYS[index])).toEqual([3, 7, 14, 30, 30]);
    expect(card).toMatchObject({ phase: 'review', stepIndex: 4 });
  });

  it.each([
    [0, 3],
    [1, 7],
    [2, 14],
    [3, 30],
    [4, 30],
  ])('good from interval index %i is due in %i days', (stepIndex, expectedDays) => {
    expect(rateSrsCard(reviewCard(stepIndex), 'good', NOW).dueAt).toBe(NOW + expectedDays * DAY_MS);
  });

  it('hard keeps the same interval', () => {
    expect(rateSrsCard(reviewCard(2), 'hard', NOW)).toMatchObject({
      phase: 'review',
      stepIndex: 2,
      dueAt: NOW + 7 * DAY_MS,
    });
  });

  it('easy jumps two intervals and is capped at 30 days', () => {
    expect(rateSrsCard(reviewCard(1), 'easy', NOW).dueAt).toBe(NOW + 14 * DAY_MS);
    expect(rateSrsCard(reviewCard(3), 'easy', NOW).dueAt).toBe(NOW + 30 * DAY_MS);
  });

  it('again (forgotten) goes back to the first learning step and counts a lapse', () => {
    expect(rateSrsCard(reviewCard(4, 2), 'again', NOW)).toEqual({
      cardId: 'vocab-family',
      phase: 'learning',
      stepIndex: 0,
      dueAt: NOW + MINUTE_MS,
      lapses: 3,
    });
  });

  it('a forgotten card has to pass the learning steps again before 1 day', () => {
    const relearned = rateMany(reviewCard(3), ['again', 'good', 'good'], NOW);
    expect(relearned).toMatchObject({ phase: 'review', stepIndex: 0, dueAt: NOW + DAY_MS });
  });
});

describe('getDueCards', () => {
  function cardDueAt(cardId: string, dueAt: number): SrsCard {
    return { cardId, phase: 'review', stepIndex: 0, dueAt, lapses: 0 };
  }

  it('returns only cards due now or earlier, most overdue first', () => {
    const cards = [
      cardDueAt('later', NOW + MINUTE_MS),
      cardDueAt('now', NOW),
      cardDueAt('two-days-ago', NOW - 2 * DAY_MS),
      cardDueAt('one-hour-ago', NOW - 60 * MINUTE_MS),
    ];
    expect(getDueCards(cards, NOW).map((card) => card.cardId)).toEqual([
      'two-days-ago',
      'one-hour-ago',
      'now',
    ]);
  });

  it('keeps the input order for cards due at the same time', () => {
    const cards = [cardDueAt('b', NOW), cardDueAt('a', NOW), cardDueAt('c', NOW)];
    expect(getDueCards(cards, NOW).map((card) => card.cardId)).toEqual(['b', 'a', 'c']);
  });

  it('returns an empty queue when nothing is due and does not reorder the input', () => {
    const cards = [cardDueAt('b', NOW + DAY_MS), cardDueAt('a', NOW + MINUTE_MS)];
    expect(getDueCards(cards, NOW)).toEqual([]);
    expect(cards.map((card) => card.cardId)).toEqual(['b', 'a']);
  });

  it('includes a new card right away and a rated card once its step has passed', () => {
    const newCard = createSrsCard('vocab-new', NOW);
    const ratedCard = rateSrsCard(createSrsCard('vocab-rated', NOW), 'good', NOW);
    expect(getDueCards([ratedCard, newCard], NOW).map((card) => card.cardId)).toEqual([
      'vocab-new',
    ]);
    expect(
      getDueCards([ratedCard, newCard], NOW + 10 * MINUTE_MS).map((card) => card.cardId),
    ).toEqual(['vocab-new', 'vocab-rated']);
  });
});
