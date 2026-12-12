import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { VocabularyWord } from '../../content/contentTypes';
import { BackHomeLink } from '../../components/layout/BackHomeLink';
import { PAGE_DESCRIPTION_CLASS, PAGE_TITLE_CLASS } from '../../components/layout/pageClasses';
import { cn } from '../../lib/cn';
import { SESSION_CARD_LIMIT } from './flashcardSession';
import { CardsMessage } from './CardsMessage';
import { StudySession } from './StudySession';
import { useVocabulary } from './useVocabulary';

// Same array every render while there are no words, so the useMemo below only changes when the words do.
const NO_WORDS: readonly VocabularyWord[] = [];

/** Page of the "Flashcards" tab: loads the words, then hands them to the session (or says why there is nothing). */
export function CardsPage() {
  const { t } = useTranslation();
  const vocabulary = useVocabulary();
  const words = vocabulary.status === 'success' ? vocabulary.words : NO_WORDS;
  // slice() makes a new array: without useMemo the session would get a "new" list on every render.
  const sessionWords = useMemo(() => words.slice(0, SESSION_CARD_LIMIT), [words]);
  // Study again: a new `round` remounts the session (fresh cards), `startedAt` is when the learner pressed the button.
  const [restart, setRestart] = useState({ round: 0, startedAt: 0 });

  return (
    <div>
      <h1 className={cn(PAGE_TITLE_CLASS, 'motion-safe:animate-rise')}>{t('cards.title')}</h1>

      {/* Always in the page, only its text changes (a live region added together with its text is often not read). */}
      <p role="status" className={PAGE_DESCRIPTION_CLASS}>
        {vocabulary.status === 'loading' ? t('cards.loading') : ''}
      </p>

      {vocabulary.status === 'error' && (
        <div role="alert">
          <CardsMessage
            title={t('cards.loadError.title')}
            description={t('cards.loadError.description')}
          >
            <BackHomeLink />
          </CardsMessage>
        </div>
      )}

      {vocabulary.status === 'success' && vocabulary.words.length === 0 && (
        <CardsMessage title={t('cards.empty.title')} description={t('cards.empty.description')}>
          <BackHomeLink />
        </CardsMessage>
      )}

      {vocabulary.status === 'success' && vocabulary.words.length > 0 && (
        <StudySession
          key={restart.round}
          words={sessionWords}
          startedAt={restart.round === 0 ? vocabulary.loadedAt : restart.startedAt}
          onRestart={() => {
            setRestart((previous) => ({ round: previous.round + 1, startedAt: Date.now() }));
          }}
        />
      )}
    </div>
  );
}
