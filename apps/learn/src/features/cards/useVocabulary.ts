import { useEffect, useState } from 'react';
import { getVocabulary } from '../../content/contentApi';
import type { VocabularyWord } from '../../content/contentTypes';

export type VocabularyState =
  | { status: 'loading' }
  | { status: 'error' }
  /** `loadedAt` (epoch ms) is the moment the session starts: every card is due from then on. */
  | { status: 'success'; words: VocabularyWord[]; loadedAt: number };

/** Loads the words once when the page opens (`getVocabulary` is async, like a call to the API in Phase 3). */
export function useVocabulary(): VocabularyState {
  const [state, setState] = useState<VocabularyState>({ status: 'loading' });

  useEffect(() => {
    let isCancelled = false;

    getVocabulary().then(
      (words) => {
        if (!isCancelled) {
          setState({ status: 'success', words, loadedAt: Date.now() });
        }
      },
      () => {
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      },
    );

    return () => {
      isCancelled = true;
    };
  }, []);

  return state;
}
