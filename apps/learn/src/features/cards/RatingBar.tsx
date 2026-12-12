import { useTranslation } from 'react-i18next';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { cn } from '../../lib/cn';
import { SRS_RATINGS, type SrsRating } from '../../lib/srs';

type RatingBarProps = {
  /** The learner can only rate after turning the card over. */
  isEnabled: boolean;
  onRate: (rating: SrsRating) => void;
};

/** The four answers in the order of lib/srs.ts: again, hard, good, easy. The digit on each is its keyboard shortcut. */
export function RatingBar({ isEnabled, onRate }: RatingBarProps) {
  const { t } = useTranslation();

  return (
    <ul role="list" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
              'flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-foreground/12 px-4 text-body-sm font-semibold text-foreground transition-colors hover:bg-foreground/6 disabled:cursor-not-allowed disabled:border-foreground/6 disabled:text-muted disabled:hover:bg-transparent',
              FOCUS_RING_CLASS,
            )}
          >
            {t(`cards.rating.${rating}`)}
            {/* Decoration for the shortcut: the name of the button stays the label alone. */}
            <kbd aria-hidden="true" className="font-sans text-xs font-normal text-muted">
              {index + 1}
            </kbd>
          </button>
        </li>
      ))}
    </ul>
  );
}
