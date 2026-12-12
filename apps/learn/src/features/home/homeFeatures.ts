import { ROUTE_PATH, type NavLabelKey, type RoutePath } from '../../content/navigation';

/** Card of the home page that opens one tab: its title is the tab label, so card and tab always read the same. */
export type HomeFeature = {
  path: RoutePath;
  titleKey: NavLabelKey;
  descriptionKey: `home.features.${string}`;
  /** Decoration of the card (aria-hidden), from the prototype. */
  emoji: string;
};

/** One card per tab except home, in tab order. */
export const HOME_FEATURES = [
  {
    path: ROUTE_PATH.cards,
    titleKey: 'nav.cards',
    descriptionKey: 'home.features.cards',
    emoji: '🎴',
  },
  {
    path: ROUTE_PATH.grammar,
    titleKey: 'nav.grammar',
    descriptionKey: 'home.features.grammar',
    emoji: '🧩',
  },
  {
    path: ROUTE_PATH.practice,
    titleKey: 'nav.practice',
    descriptionKey: 'home.features.practice',
    emoji: '🏆',
  },
  {
    path: ROUTE_PATH.progress,
    titleKey: 'nav.progress',
    descriptionKey: 'home.features.progress',
    emoji: '📊',
  },
] as const satisfies readonly HomeFeature[];

/** Tips of the day, one per calendar day in turn (prototype). */
export const DAILY_TIP_KEYS = [
  'home.tip.items.shortDaily',
  'home.tip.items.readAloud',
  'home.tip.items.reviewOnTime',
  'home.tip.items.writeSentence',
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Tip for the day that contains `now` (epoch ms, UTC days): the same tip all day, the next one tomorrow. */
export function getDailyTipKey(now: number): (typeof DAILY_TIP_KEYS)[number] {
  const dayNumber = Math.floor(now / DAY_MS);
  return DAILY_TIP_KEYS[dayNumber % DAILY_TIP_KEYS.length] ?? DAILY_TIP_KEYS[0];
}
