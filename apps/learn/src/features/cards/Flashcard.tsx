import { useTranslation } from 'react-i18next';
import type { VocabularyWord } from '../../content/contentTypes';
import { cn } from '../../lib/cn';

type FlashcardProps = {
  word: VocabularyWord;
  /** `false`: the word is up; `true`: the meaning and the example are up. */
  isFlipped: boolean;
};

// Both faces share one grid cell, so the card is as tall as the taller face (long text never gets cut off, also at
// 375px). `backface-hidden` hides a face while it points away; the 3D flip itself is plain CSS.
const FACE_CLASS =
  '[grid-area:1/1] flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-foreground/12 bg-foreground/4 p-6 text-center backface-hidden sm:p-8';

/**
 * A card that turns over in 3D. Both faces are always in the page (the turn needs them), but only the face that is up
 * is exposed to screen readers: the other one is `aria-hidden`.
 * The learner's language is Vietnamese and the learned language English, so the content carries `lang` per element.
 */
export function Flashcard({ word, isFlipped }: FlashcardProps) {
  const { t } = useTranslation();

  return (
    <div className="perspective-distant">
      <div
        className={cn(
          'grid transform-3d motion-safe:transition-transform motion-safe:duration-500',
          isFlipped && 'rotate-y-180',
        )}
      >
        <div aria-hidden={isFlipped} className={FACE_CLASS}>
          <p className="text-body-sm text-muted">
            {word.level.toUpperCase()} · {t(`cards.partOfSpeech.${word.partOfSpeech}`)}
          </p>
          <p lang="en" className="text-4xl font-semibold tracking-tight break-words sm:text-5xl">
            {word.word}
          </p>
        </div>

        <div aria-hidden={!isFlipped} className={cn(FACE_CLASS, 'rotate-y-180')}>
          <p lang="vi" className="text-3xl font-semibold tracking-tight break-words sm:text-4xl">
            {word.meaningVi}
          </p>
          <div className="space-y-1">
            <p lang="en" className="text-lg">
              {word.example.en}
            </p>
            <p lang="vi" className="text-body-sm text-muted">
              {word.example.vi}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
