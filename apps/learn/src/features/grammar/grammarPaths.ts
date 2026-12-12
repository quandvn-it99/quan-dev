import { CEFR_LEVELS, type CefrLevel, type GrammarUnit } from '../../content/contentTypes';
import { ROUTE_PATH } from '../../content/navigation';

/** Query parameter of the grammar page that remembers the selected level tab, e.g. `/grammar?level=b1`. */
export const LEVEL_SEARCH_PARAM = 'level';

/** Level shown when the URL names none (or an unknown one). */
export const DEFAULT_LEVEL: CefrLevel = 'a1';

/**
 * Narrows a URL value to a known level, like `Enum.TryParse(value, ignoreCase: true, …)` in C#: `B1` and `b1` both
 * give `b1`; unknown or missing gives `null`.
 */
export function parseCefrLevel(value: string | null | undefined): CefrLevel | null {
  const normalizedValue = value?.toLowerCase();
  return CEFR_LEVELS.find((level) => level === normalizedValue) ?? null;
}

/** Grammar page with one level tab selected, e.g. `/grammar?level=b1`. */
export function getGrammarLevelPath(level: CefrLevel): string {
  return `${ROUTE_PATH.grammar}?${LEVEL_SEARCH_PARAM}=${level}`;
}

/** Page of one unit, e.g. `/grammar/a1/a1-unit-1` (the route is `/grammar/:level/:unit`). */
export function getGrammarUnitPath(unit: Pick<GrammarUnit, 'id' | 'level'>): string {
  return `${ROUTE_PATH.grammar}/${unit.level}/${unit.id}`;
}
