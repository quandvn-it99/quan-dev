import { describe, expect, it } from 'vitest';
import { createSrsCard, rateSrsCard } from '../../lib/srs';
import {
  createSession,
  getLearnedCount,
  getRatingForKey,
  getSessionView,
  sessionReducer,
  type SessionState,
} from './flashcardSession';

const NOW = 1_700_000_000_000;
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

/** A session at `NOW` whose card `a` is face up (turned over) and ready to be rated. */
function createFlippedSession(cardIds: string[]): SessionState {
  return sessionReducer(createSession(cardIds, NOW), { type: 'flip', now: NOW });
}

describe('createSession', () => {
  it('makes every card new and due, in the given order', () => {
    const state = createSession(['a', 'b'], NOW);

    expect(state.cards).toEqual([createSrsCard('a', NOW), createSrsCard('b', NOW)]);
    expect(state.isFlipped).toBe(false);
    expect(state.answerCount).toBe(0);
    expect(getSessionView(state)).toEqual({ status: 'studying', card: createSrsCard('a', NOW) });
  });

  it('is complete at once when there are no cards', () => {
    expect(getSessionView(createSession([], NOW))).toEqual({ status: 'complete' });
  });
});

describe('flip', () => {
  it('turns the card over and back', () => {
    const flipped = createFlippedSession(['a']);
    const flippedBack = sessionReducer(flipped, { type: 'flip', now: NOW });

    expect(flipped.isFlipped).toBe(true);
    expect(flippedBack.isFlipped).toBe(false);
  });
});

describe('rate', () => {
  it('ignores a rating while the card is face down', () => {
    const state = createSession(['a'], NOW);

    expect(sessionReducer(state, { type: 'rate', rating: 'good', now: NOW })).toBe(state);
  });

  it.each(['again', 'hard', 'good', 'easy'] as const)(
    'applies the srs result of %s to the current card and turns the next card face down',
    (rating) => {
      const state = createFlippedSession(['a', 'b']);

      const rated = sessionReducer(state, { type: 'rate', rating, now: NOW });

      expect(rated.cards[0]).toEqual(rateSrsCard(createSrsCard('a', NOW), rating, NOW));
      expect(rated.cards[1]).toEqual(createSrsCard('b', NOW));
      expect(rated.isFlipped).toBe(false);
      expect(rated.answerCount).toBe(1);
    },
  );

  it('moves on to the next due card', () => {
    const state = createFlippedSession(['a', 'b']);

    const rated = sessionReducer(state, { type: 'rate', rating: 'good', now: NOW });

    expect(getSessionView(rated)).toMatchObject({ status: 'studying', card: { cardId: 'b' } });
  });
});

describe('cards that are still learning but not due', () => {
  it('waits when every card is in a learning step that is not due yet', () => {
    const rated = sessionReducer(createFlippedSession(['a']), {
      type: 'rate',
      rating: 'again',
      now: NOW,
    });

    // Again sends the card back to the 1 minute step.
    expect(getSessionView(rated)).toMatchObject({
      status: 'waiting',
      nextCard: { cardId: 'a' },
    });
  });

  it('studies the soonest waiting card early, then goes back to waiting', () => {
    const waiting = sessionReducer(createFlippedSession(['a']), {
      type: 'rate',
      rating: 'again',
      now: NOW,
    });

    const early = sessionReducer(waiting, { type: 'studyEarly', now: NOW });
    expect(getSessionView(early)).toMatchObject({ status: 'studying', card: { cardId: 'a' } });

    const flipped = sessionReducer(early, { type: 'flip', now: NOW });
    const rated = sessionReducer(flipped, { type: 'rate', rating: 'good', now: NOW });
    expect(rated.earlyCardId).toBeNull();
    expect(getSessionView(rated)).toMatchObject({ status: 'waiting' });
  });

  it('ignores "study early" while a card is due', () => {
    const state = createSession(['a'], NOW);

    expect(sessionReducer(state, { type: 'studyEarly', now: NOW })).toBe(state);
  });

  it('lets a waiting card come back once it is due', () => {
    const waiting = sessionReducer(createFlippedSession(['a']), {
      type: 'rate',
      rating: 'again',
      now: NOW,
    });

    expect(getSessionView({ ...waiting, now: NOW + MINUTE_MS })).toMatchObject({
      status: 'studying',
      card: { cardId: 'a' },
    });
  });
});

describe('complete', () => {
  it('is complete when every card has left the learning steps', () => {
    const rated = sessionReducer(createFlippedSession(['a']), {
      type: 'rate',
      rating: 'easy',
      now: NOW,
    });

    expect(getSessionView(rated)).toEqual({ status: 'complete' });
    expect(getLearnedCount(rated)).toBe(1);
    // Easy on a new card: next review in 3 days, nothing due before that.
    expect(rated.cards[0]?.dueAt).toBe(NOW + 3 * DAY_MS);
  });

  it('ignores flip, rate and study early once complete', () => {
    const complete = sessionReducer(createFlippedSession(['a']), {
      type: 'rate',
      rating: 'easy',
      now: NOW,
    });

    expect(sessionReducer(complete, { type: 'flip', now: NOW })).toBe(complete);
    expect(sessionReducer(complete, { type: 'rate', rating: 'good', now: NOW })).toBe(complete);
    expect(sessionReducer(complete, { type: 'studyEarly', now: NOW })).toBe(complete);
  });
});

describe('getRatingForKey', () => {
  it('maps 1-4 to again, hard, good, easy', () => {
    expect(['1', '2', '3', '4'].map(getRatingForKey)).toEqual(['again', 'hard', 'good', 'easy']);
  });

  it.each(['0', '5', ' ', 'Enter', 'a', ''])('maps %j to nothing', (key) => {
    expect(getRatingForKey(key)).toBeUndefined();
  });
});
