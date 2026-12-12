// Typewriter of the home page as a pure step function (like a small state machine in C#): the component only waits
// `delayMs` and calls it again, so the timing rules can be tested without timers.

export type TypingState = {
  phraseIndex: number;
  /** Characters of the current phrase that are on screen. */
  visibleLength: number;
  isDeleting: boolean;
};

// Prototype timings: type a letter every 90ms, delete every 40ms, keep a full phrase 1.4s, pause 0.3s before the next.
export const TYPE_DELAY_MS = 90;
export const DELETE_DELAY_MS = 40;
export const HOLD_DELAY_MS = 1400;
export const NEXT_PHRASE_DELAY_MS = 300;

export const INITIAL_TYPING_STATE: TypingState = {
  phraseIndex: 0,
  visibleLength: 0,
  isDeleting: false,
};

/** One step of the typewriter: the next state and how long to wait before the step after it. */
export function nextTypingState(
  state: TypingState,
  phraseLengths: readonly number[],
): { state: TypingState; delayMs: number } {
  const phraseLength = phraseLengths[state.phraseIndex] ?? 0;

  if (!state.isDeleting) {
    if (state.visibleLength < phraseLength) {
      return {
        state: { ...state, visibleLength: state.visibleLength + 1 },
        delayMs: TYPE_DELAY_MS,
      };
    }
    // Whole phrase on screen: keep it a moment, then start deleting.
    return { state: { ...state, isDeleting: true }, delayMs: HOLD_DELAY_MS };
  }

  if (state.visibleLength > 0) {
    return {
      state: { ...state, visibleLength: state.visibleLength - 1 },
      delayMs: DELETE_DELAY_MS,
    };
  }
  // Deleted: go on with the next phrase (back to the first after the last).
  const phraseCount = Math.max(phraseLengths.length, 1);
  return {
    state: {
      phraseIndex: (state.phraseIndex + 1) % phraseCount,
      visibleLength: 0,
      isDeleting: false,
    },
    delayMs: NEXT_PHRASE_DELAY_MS,
  };
}
