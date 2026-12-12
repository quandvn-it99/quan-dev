import { useId, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { BackHomeLink } from '../../components/layout/BackHomeLink';
import { PAGE_DESCRIPTION_CLASS, PAGE_TITLE_CLASS } from '../../components/layout/pageClasses';
import { CARD_CLASS } from '../../components/ui/cardClasses';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { CEFR_LEVELS, type CefrLevel, type GrammarUnit } from '../../content/contentTypes';
import { cn } from '../../lib/cn';
import { DEFAULT_LEVEL, LEVEL_SEARCH_PARAM, parseCefrLevel } from './grammarPaths';
import { LevelTabs } from './LevelTabs';
import { StructureSection } from './StructureSection';
import { UnitList } from './UnitList';
import { useGrammarContent } from './useGrammarContent';

// Same array every render while nothing is loaded, so the useMemo below only changes when the units do.
const NO_UNITS: readonly GrammarUnit[] = [];

/** Units of each level in learning order (`order`), like a LINQ `GroupBy` + `OrderBy`. */
function groupUnitsByLevel(units: readonly GrammarUnit[]): Record<CefrLevel, GrammarUnit[]> {
  const groups = Object.fromEntries(
    CEFR_LEVELS.map((level) => [
      level,
      units.filter((unit) => unit.level === level).sort((a, b) => a.order - b.order),
    ]),
  );
  return groups as Record<CefrLevel, GrammarUnit[]>;
}

/**
 * Page of the "Grammar" tab: level tabs A1–C1 with the units of the selected level, then the verb patterns.
 * The selected level lives in the URL (`?level=b1`), so going back from a unit page returns to the same tab.
 */
export function GrammarPage() {
  const { t } = useTranslation();
  const idPrefix = useId();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLevel = parseCefrLevel(searchParams.get(LEVEL_SEARCH_PARAM)) ?? DEFAULT_LEVEL;
  const grammar = useGrammarContent();
  const units = grammar.status === 'success' ? grammar.content.units : NO_UNITS;
  const unitsByLevel = useMemo(() => groupUnitsByLevel(units), [units]);

  function handleLevelChange(level: CefrLevel) {
    // replace: switching tabs is not a new page in the Back history; preventScrollReset: stay where the tabs are.
    setSearchParams({ [LEVEL_SEARCH_PARAM]: level }, { replace: true, preventScrollReset: true });
  }

  const getTabId = (level: CefrLevel) => `${idPrefix}-tab-${level}`;
  const getPanelId = (level: CefrLevel) => `${idPrefix}-panel-${level}`;

  return (
    <div>
      <h1 className={cn(PAGE_TITLE_CLASS, 'motion-safe:animate-rise')}>{t('grammar.title')}</h1>
      <p className={PAGE_DESCRIPTION_CLASS}>{t('grammar.description')}</p>

      {/* Always in the page, only its text changes (a live region added together with its text is often not read). */}
      <p role="status" className="mt-2 text-body-sm text-muted">
        {grammar.status === 'loading' ? t('grammar.loading') : ''}
      </p>

      {grammar.status === 'error' && (
        <div role="alert" className={cn(CARD_CLASS, 'p-panel mt-8 max-w-xl')}>
          <h2 className="text-2xl font-black tracking-tight">{t('grammar.loadError.title')}</h2>
          <p className="mt-3 text-muted">{t('grammar.loadError.description')}</p>
          <BackHomeLink />
        </div>
      )}

      {grammar.status === 'success' && (
        <>
          <section aria-labelledby={`${idPrefix}-units-heading`} className="mt-8">
            <h2 id={`${idPrefix}-units-heading`} className="sr-only">
              {t('grammar.unitsHeading')}
            </h2>
            <LevelTabs
              selectedLevel={selectedLevel}
              onLevelChange={handleLevelChange}
              getTabId={getTabId}
              getPanelId={getPanelId}
            />
            {/* One panel per tab (aria-controls must point at an element that exists); only the selected one shows.
                The panel itself takes focus only when it has nothing focusable inside (no unit link), as in the
                WAI-ARIA tabs pattern; otherwise Tab goes straight from the tab to the first unit. */}
            {CEFR_LEVELS.map((level) => (
              <div
                key={level}
                role="tabpanel"
                id={getPanelId(level)}
                aria-labelledby={getTabId(level)}
                hidden={level !== selectedLevel}
                tabIndex={unitsByLevel[level].length === 0 ? 0 : undefined}
                className={cn(FOCUS_RING_CLASS, 'rounded-card')}
              >
                <UnitList units={unitsByLevel[level]} />
              </div>
            ))}
          </section>

          <StructureSection patterns={grammar.content.patterns} />
        </>
      )}
    </div>
  );
}
