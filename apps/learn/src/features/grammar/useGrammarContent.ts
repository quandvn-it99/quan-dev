import { useEffect, useState } from 'react';
import { getGrammarUnits, getStructurePatterns } from '../../content/contentApi';
import type { GrammarUnit, StructurePattern } from '../../content/contentTypes';

export type GrammarContent = {
  units: GrammarUnit[];
  patterns: StructurePattern[];
};

export type GrammarContentState =
  { status: 'loading' } | { status: 'error' } | { status: 'success'; content: GrammarContent };

// Module-level function: the same reference on every render, so the effect below runs once.
async function loadGrammarContent(): Promise<GrammarContent> {
  const [units, patterns] = await Promise.all([getGrammarUnits(), getStructurePatterns()]);
  return { units, patterns };
}

/**
 * Loads the grammar units and the structure patterns once when the page opens (both are async, like two API calls in
 * Phase 3; `Promise.all` is `Task.WhenAll` in C#). Either one failing shows the error state.
 */
export function useGrammarContent(): GrammarContentState {
  const [state, setState] = useState<GrammarContentState>({ status: 'loading' });

  useEffect(() => {
    let isCancelled = false;

    loadGrammarContent().then(
      (content) => {
        if (!isCancelled) {
          setState({ status: 'success', content });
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
