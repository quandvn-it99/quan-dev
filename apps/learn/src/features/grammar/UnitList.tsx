import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CARD_CLASS, CARD_HOVER_CLASS } from '../../components/ui/cardClasses';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import type { GrammarUnit } from '../../content/contentTypes';
import { cn } from '../../lib/cn';
import { getGrammarUnitPath } from './grammarPaths';

type UnitListProps = {
  /** Units of one level, already in learning order. */
  units: readonly GrammarUnit[];
};

/** Units of the selected level as link cards; each opens the unit page. Says so when the level has no unit yet. */
export function UnitList({ units }: UnitListProps) {
  const { t } = useTranslation();

  if (units.length === 0) {
    return <p className="mt-6 text-muted">{t('grammar.noUnits')}</p>;
  }

  return (
    <ul role="list" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {units.map((unit) => (
        <li key={unit.id}>
          <Link
            to={getGrammarUnitPath(unit)}
            className={cn(
              CARD_CLASS,
              CARD_HOVER_CLASS,
              FOCUS_RING_CLASS,
              'p-card flex h-full min-h-11 flex-col',
            )}
          >
            <span className="text-accent-cyan text-body-sm font-bold">
              {t('grammar.unitLabel', { order: unit.order })}
            </span>{' '}
            <span lang="en" className="mt-1 text-xl font-black tracking-tight">
              {unit.title}
            </span>{' '}
            <span lang="vi" className="mt-2 text-muted">
              {unit.summaryVi}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
