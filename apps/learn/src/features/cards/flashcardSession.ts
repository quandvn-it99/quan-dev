// State of one flashcard session as a pure reducer (like a small state machine in C#): no clock, no React, no storage.
// The caller passes `now` (epoch milliseconds) inside each action, the same way lib/srs.ts takes it.
//
// What the screen shows follows from the state (`getSessionView`):
// - `studying`: a card is due now, or the learner chose to study a waiting card early.
// - `waiting`: nothing is due, but some cards are still in their short learning steps (e.g. 1 minute after "again").
// - `complete`: every card has left the learning phase and nothing is due.
import {
  createSrsCard,
  getDueCards,
  rateSrsCard,
  SRS_RATINGS,
  type SrsCard,
  type SrsRating,
} from '../../lib/srs';

/** Words in one session: 10 words need about 20-30 answers, a good size for a short sitting. */
export const SESSION_CARD_LIMIT = 10;

export type SessionState = {
  cards: readonly SrsCard[];
  /** Time of the last action; due cards are worked out against it. */
  now: number;
  isFlipped: boolean;
  /** Card the learner chose to study before it is due (the "study now" button of the waiting screen). */
  earlyCardId: string | null;
  /** How many answers were given in this session (counts repeats of the same card). */
  answerCount: number;
};

export type SessionAction =
  | { type: 'flip'; now: number }
  | { type: 'rate'; rating: SrsRating; now: number }
  | { type: 'studyEarly'; now: number };

export type SessionView =
  | { status: 'studying'; card: SrsCard }
  | { status: 'waiting'; nextCard: SrsCard }
  | { status: 'complete' };

/** All cards new and due at once, in the order of `cardIds`. */
export function createSession(cardIds: readonly string[], now: number): SessionState {
  return {
    cards: cardIds.map((cardId) => createSrsCard(cardId, now)),
    now,
    isFlipped: false,
    earlyCardId: null,
    answerCount: 0,
  };
}

export function getSessionView(state: SessionState): SessionView {
  const earlyCard = state.cards.find((card) => card.cardId === state.earlyCardId);
  if (earlyCard) {
    return { status: 'studying', card: earlyCard };
  }

  const [dueCard] = getDueCards(state.cards, state.now);
  if (dueCard) {
    return { status: 'studying', card: dueCard };
  }

  // Nothing due: cards still learning come back within minutes, review cards are days away (the session is over).
  const [nextCard] = state.cards
    .filter((card) => card.phase === 'learning')
    .sort((first, second) => first.dueAt - second.dueAt);
  if (nextCard) {
    return { status: 'waiting', nextCard };
  }

  return { status: 'complete' };
}

/** Cards that left the learning steps, for the progress line. */
export function getLearnedCount(state: SessionState): number {
  return state.cards.filter((card) => card.phase === 'review').length;
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  const view = getSessionView({ ...state, now: action.now });

  switch (action.type) {
    case 'flip':
      return view.status === 'studying'
        ? { ...state, now: action.now, isFlipped: !state.isFlipped }
        : state;

    case 'rate': {
      // A card must be turned over before it is rated, like looking at the answer before saying how well you knew it.
      if (view.status !== 'studying' || !state.isFlipped) {
        return state;
      }
      const ratedCard = rateSrsCard(view.card, action.rating, action.now);
      return {
        cards: state.cards.map((card) => (card.cardId === ratedCard.cardId ? ratedCard : card)),
        now: action.now,
        isFlipped: false,
        earlyCardId: null,
        answerCount: state.answerCount + 1,
      };
    }

    case 'studyEarly':
      return view.status === 'waiting'
        ? { ...state, now: action.now, isFlipped: false, earlyCardId: view.nextCard.cardId }
        : state;
  }
}

/** Rating of a keyboard digit: "1" → again, "2" → hard, "3" → good, "4" → easy; anything else → undefined. */
export function getRatingForKey(key: string): SrsRating | undefined {
  const position = Number(key);
  return Number.isInteger(position) ? SRS_RATINGS[position - 1] : undefined;
}
