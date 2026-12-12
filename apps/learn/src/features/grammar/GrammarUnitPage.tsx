import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { PAGE_DESCRIPTION_CLASS, PAGE_TITLE_CLASS } from '../../components/layout/pageClasses';
import { GHOST_BUTTON_CLASS } from '../../components/ui/buttonClasses';
import { CARD_CLASS } from '../../components/ui/cardClasses';
import { ROUTE_PATH } from '../../content/navigation';
import { cn } from '../../lib/cn';
import { getGrammarLevelPath, parseCefrLevel } from './grammarPaths';
import { useGrammarContent } from './useGrammarContent';

type UnitMessageProps = {
  title: string;
  description: string;
};

/** Message card of the unit page (load error, unknown unit, unit without content yet). */
function UnitMessage({ title, description }: UnitMessageProps) {
  return (
    <div className={cn(CARD_CLASS, 'p-panel mt-8 max-w-xl')}>
      <h2 className="text-2xl font-black tracking-tight">{title}</h2>
      <p className="mt-3 text-muted">{description}</p>
    </div>
  );
}

/**
 * Page of one grammar unit, `/grammar/:level/:unit`: its rules with example sentences. The unit must belong to the
 * level in the URL; an unknown pair says "not found" instead of showing another unit.
 */
export function GrammarUnitPage() {
  const { t } = useTranslation();
  const params = useParams();
  const level = parseCefrLevel(params.level);
  const grammar = useGrammarContent();
  const unit =
    grammar.status === 'success'
      ? grammar.content.units.find((item) => item.id === params.unit && item.level === level)
      : undefined;
  // Back to the tab of this unit's level; an unknown level goes back to the default tab.
  const backPath = level === null ? ROUTE_PATH.grammar : getGrammarLevelPath(level);

  return (
    <div>
      {unit === undefined ? (
        <h1 className={cn(PAGE_TITLE_CLASS, 'motion-safe:animate-rise')}>{t('grammar.title')}</h1>
      ) : (
        <>
          <p className="text-accent-cyan text-body-sm font-bold">
            {t('grammar.unitEyebrow', {
              level: t(`grammar.levels.${unit.level}.code`),
              order: unit.order,
            })}
          </p>
          <h1 lang="en" className={cn(PAGE_TITLE_CLASS, 'motion-safe:animate-rise mt-1')}>
            {unit.title}
          </h1>
          <p lang="vi" className={PAGE_DESCRIPTION_CLASS}>
            {unit.summaryVi}
          </p>
        </>
      )}

      {/* Always in the page, only its text changes (a live region added together with its text is often not read). */}
      <p role="status" className="mt-2 text-body-sm text-muted">
        {grammar.status === 'loading' ? t('grammar.loading') : ''}
      </p>

      {grammar.status === 'error' && (
        <div role="alert">
          <UnitMessage
            title={t('grammar.loadError.title')}
            description={t('grammar.loadError.description')}
          />
        </div>
      )}

      {grammar.status === 'success' && unit === undefined && (
        <UnitMessage
          title={t('grammar.unitNotFound.title')}
          description={t('grammar.unitNotFound.description')}
        />
      )}

      {unit?.points.length === 0 && (
        <UnitMessage
          title={t('grammar.noContent.title')}
          description={t('grammar.noContent.description')}
        />
      )}

      {unit !== undefined && unit.points.length > 0 && (
        <ol role="list" className="mt-8 flex max-w-3xl flex-col gap-4">
          {unit.points.map((point, index) => (
            // Points have no id and never change order inside a loaded unit, so the index is a stable key.
            <li key={index} className={cn(CARD_CLASS, 'p-card')}>
              <h2 className="text-accent-cyan text-body-sm font-bold">
                {t('grammar.ruleLabel', { number: index + 1 })}
              </h2>
              <p lang="vi" className="mt-2 text-lg">
                {point.ruleVi}
              </p>
              {point.examples.length > 0 && (
                <ul role="list" className="mt-4 flex flex-col gap-3">
                  {point.examples.map((example, exampleIndex) => (
                    <li key={exampleIndex} className="border-l-2 border-accent-violet pl-4">
                      <p lang="en" className="font-bold">
                        {example.en}
                      </p>
                      <p lang="vi" className="text-muted">
                        {example.vi}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}

      <Link to={backPath} className={cn(GHOST_BUTTON_CLASS, 'mt-8')}>
        {t('grammar.backToUnits')}
      </Link>
    </div>
  );
}
