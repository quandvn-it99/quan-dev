import { useTranslation } from 'react-i18next';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { cn } from '../../lib/cn';
import { SRS_RATINGS, type SrsRating } from '../../lib/srs';

type RatingBarProps = {
  /** The learner can only rate after turning the card over. */
  isEnabled: boolean;
  onRate: (rating: SrsRating) => void;
};

// Gradient of each answer, by rating (prototype colors: red-orange, amber, cyan-blue, green). The label is dark on
// all four: white would be under 3:1 on these light colors, dark is at least 5.2:1.
const RATING_GRADIENT_CLASSES = {
  again: 'from-rating-again-start to-rating-again-end',
  hard: 'from-rating-hard-start to-rating-hard-end',
  good: 'from-rating-good-start to-rating-good-end',
  easy: 'from-rating-easy-start to-rating-easy-end',
} as const satisfies Record<SrsRating, string>;

/** The four answers in the order of lib/srs.ts: again, hard, good, easy. The digit on each is its keyboard shortcut. */
export function RatingBar({ isEnabled, onRate }: RatingBarProps) {
  const { t } = useTranslation();

  return (
    <ul role="list" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {SRS_RATINGS.map((rating, index) => (
        <li key={rating}>
          <button
            type="button"
            disabled={!isEnabled}
            aria-keyshortcuts={String(index + 1)}
            onClick={() => {
              onRate(rating);
            }}
            className={cn(
              'flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-linear-135 px-4 text-body-sm font-bold text-background transition-[translate,opacity] duration-200 disabled:cursor-not-allowed disabled:opacity-45 motion-safe:hover:-translate-y-0.5 motion-safe:disabled:translate-y-0',
              RATING_GRADIENT_CLASSES[rating],
              FOCUS_RING_CLASS,
            )}
          >
            {t(`cards.rating.${rating}`)}
            {/* Decoration for the shortcut: the name of the button stays the label alone. */}
            <kbd aria-hidden="true" className="font-sans text-xs font-semibold opacity-80">
              {index + 1}
            </kbd>
          </button>
        </li>
      ))}
    </ul>
  );
}
