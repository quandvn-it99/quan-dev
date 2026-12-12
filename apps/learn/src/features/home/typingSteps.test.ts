import { describe, expect, it } from 'vitest';
import {
  DELETE_DELAY_MS,
  HOLD_DELAY_MS,
  INITIAL_TYPING_STATE,
  NEXT_PHRASE_DELAY_MS,
  nextTypingState,
  TYPE_DELAY_MS,
  type TypingState,
} from './typingSteps';

const LENGTHS = [2, 3];

function run(state: TypingState, steps: number): TypingState {
  let current = state;
  for (let step = 0; step < steps; step++) {
    current = nextTypingState(current, LENGTHS).state;
  }
  return current;
}

describe('nextTypingState', () => {
  it('types one letter per step', () => {
    expect(nextTypingState(INITIAL_TYPING_STATE, LENGTHS)).toEqual({
      state: { phraseIndex: 0, visibleLength: 1, isDeleting: false },
      delayMs: TYPE_DELAY_MS,
    });
  });

  it('holds a full phrase, then deletes it letter by letter', () => {
    const full = run(INITIAL_TYPING_STATE, 2);
    expect(full.visibleLength).toBe(2);

    const hold = nextTypingState(full, LENGTHS);
    expect(hold).toEqual({ state: { ...full, isDeleting: true }, delayMs: HOLD_DELAY_MS });

    expect(nextTypingState(hold.state, LENGTHS)).toEqual({
      state: { phraseIndex: 0, visibleLength: 1, isDeleting: true },
      delayMs: DELETE_DELAY_MS,
    });
  });

  it('goes on with the next phrase once deleted, and back to the first after the last', () => {
    // 2 typed + hold + 2 deleted + next.
    const second = run(INITIAL_TYPING_STATE, 6);
    expect(second).toEqual({ phraseIndex: 1, visibleLength: 0, isDeleting: false });
    expect(nextTypingState({ ...second, phraseIndex: 0, isDeleting: true }, LENGTHS).delayMs).toBe(
      NEXT_PHRASE_DELAY_MS,
    );

    // 3 typed + hold + 3 deleted + next.
    expect(run(second, 8)).toEqual(INITIAL_TYPING_STATE);
  });

  it('copes with a phrase that got shorter (language switch mid-phrase)', () => {
    const tooLong: TypingState = { phraseIndex: 0, visibleLength: 9, isDeleting: false };

    expect(nextTypingState(tooLong, LENGTHS).state.isDeleting).toBe(true);
  });
});
