// URL of every page in the header tabs, shared by the router and the tabs so paths cannot drift apart.

export const ROUTE_PATH = {
  home: '/',
  cards: '/cards',
  grammar: '/grammar',
  practice: '/practice',
  progress: '/progress',
} as const;

/** Union of every page path ('/' | '/cards' | …), like an enum RoutePath in C#. */
export type RoutePath = (typeof ROUTE_PATH)[keyof typeof ROUTE_PATH];

/** Header tabs, in display order. Pages built in later tasks (cards, grammar…) show a placeholder until then. */
export const NAV_ITEMS = [
  { path: ROUTE_PATH.home, labelKey: 'nav.home' },
  { path: ROUTE_PATH.cards, labelKey: 'nav.cards' },
  { path: ROUTE_PATH.grammar, labelKey: 'nav.grammar' },
  { path: ROUTE_PATH.practice, labelKey: 'nav.practice' },
  { path: ROUTE_PATH.progress, labelKey: 'nav.progress' },
] as const satisfies readonly { path: RoutePath; labelKey: `nav.${string}` }[];

export type NavItem = (typeof NAV_ITEMS)[number];

/** i18n key of a tab label, e.g. 'nav.grammar'. */
export type NavLabelKey = NavItem['labelKey'];
