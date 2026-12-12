import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GHOST_BUTTON_CLASS, PRIMARY_BUTTON_CLASS } from '../../components/ui/buttonClasses';
import { CARD_CLASS } from '../../components/ui/cardClasses';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { STRUCTURE_FORMS, type StructurePattern } from '../../content/contentTypes';
import { cn } from '../../lib/cn';
import { ALL_FORMS, filterStructurePatterns, type StructureFormFilter } from './structureFilter';

// "All" first, then every form in the order of contentTypes.ts.
const FORM_FILTERS: readonly StructureFormFilter[] = [ALL_FORMS, ...STRUCTURE_FORMS];

// Label key of each filter value. Data values stay kebab-case (`verb-ing`), i18n keys are camelCase (naming.md);
// `satisfies` makes typecheck fail when a new form is added without a label here (like a switch over an enum in C#).
const FORM_LABEL_KEY = {
  all: 'grammar.structures.forms.all',
  'verb-ing': 'grammar.structures.forms.verbIng',
  'to-verb': 'grammar.structures.forms.toVerb',
  'bare-verb': 'grammar.structures.forms.bareVerb',
  preposition: 'grammar.structures.forms.preposition',
} as const satisfies Record<StructureFormFilter, string>;

type StructureSectionProps = {
  patterns: readonly StructurePattern[];
};

/**
 * "Verb patterns" section: what follows a word (V-ing, to V, bare V, a preposition). A search box and a type filter
 * narrow the list in the browser; the patterns are already loaded, nothing is fetched again.
 */
export function StructureSection({ patterns }: StructureSectionProps) {
  const { t } = useTranslation();
  const headingId = useId();
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<StructureFormFilter>(ALL_FORMS);
  const visiblePatterns = useMemo(
    () => filterStructurePatterns(patterns, { query, form }),
    [patterns, query, form],
  );

  return (
    <section aria-labelledby={headingId} className="mt-12">
      <h2 id={headingId} className="text-2xl font-black tracking-tight">
        {t('grammar.structures.title')}
      </h2>
      <p className="mt-2 text-muted">{t('grammar.structures.description')}</p>

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor={searchId} className="text-body-sm font-bold">
            {t('grammar.structures.searchLabel')}
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder={t('grammar.structures.searchPlaceholder')}
            className={cn(
              CARD_CLASS,
              FOCUS_RING_CLASS,
              'min-h-11 w-full max-w-md rounded-full px-5 text-foreground placeholder:text-muted',
            )}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
        </div>

        <div
          role="group"
          aria-label={t('grammar.structures.filterLabel')}
          className="flex flex-wrap gap-2"
        >
          {FORM_FILTERS.map((formFilter) => {
            const isSelected = formFilter === form;

            return (
              <button
                key={formFilter}
                type="button"
                aria-pressed={isSelected}
                className={isSelected ? PRIMARY_BUTTON_CLASS : GHOST_BUTTON_CLASS}
                onClick={() => {
                  setForm(formFilter);
                }}
              >
                {t(FORM_LABEL_KEY[formFilter])}
              </button>
            );
          })}
        </div>
      </div>

      {/* Always in the page, only its text changes, so screen readers hear the new count after each change. */}
      <p role="status" className="mt-4 text-body-sm text-muted">
        {visiblePatterns.length === 0
          ? t('grammar.structures.noResults')
          : t('grammar.structures.resultCount', { count: visiblePatterns.length })}
      </p>

      {visiblePatterns.length > 0 && (
        <ul role="list" className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visiblePatterns.map((pattern) => (
            <li key={pattern.id} className={cn(CARD_CLASS, 'p-card flex flex-col')}>
              <div className="flex flex-wrap items-center gap-2 text-body-sm">
                <span className="border-surface-border text-accent-cyan rounded-full border px-3 py-0.5 font-bold">
                  {t(FORM_LABEL_KEY[pattern.form])}
                </span>
                <span className="text-muted">
                  {t('grammar.levelLabel', {
                    level: t(`grammar.levels.${pattern.level}.code`),
                  })}
                </span>
              </div>
              <p lang="en" className="mt-3 text-xl font-black tracking-tight">
                {pattern.pattern}
              </p>
              <p lang="en" className="mt-2">
                {pattern.example.en}
              </p>
              <p lang="vi" className="mt-1 text-muted">
                {pattern.example.vi}
              </p>
              <p lang="vi" className="mt-3 text-body-sm text-muted">
                {pattern.noteVi}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
