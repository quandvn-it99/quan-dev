import type { RouteObject } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { NotFoundPage } from '../components/layout/NotFoundPage';
import { PlaceholderPage } from '../components/layout/PlaceholderPage';
import { NAV_ITEMS, ROUTE_PATH } from '../content/navigation';
import { CardsPage } from '../features/cards';
import { GrammarPage, GrammarUnitPage } from '../features/grammar';
import { HomePage } from '../features/home';

// Tabs whose page is built; every other tab shows a placeholder until a later task replaces it with the real page.
const BUILT_PATHS: readonly string[] = [ROUTE_PATH.home, ROUTE_PATH.cards, ROUTE_PATH.grammar];

const PLACEHOLDER_ROUTES = NAV_ITEMS.filter((item) => !BUILT_PATHS.includes(item.path)).map(
  (item): RouteObject => ({
    path: item.path,
    element: <PlaceholderPage titleKey={item.labelKey} />,
  }),
);

/**
 * Route table of the app, like the endpoint table of an ASP.NET app. Kept apart from createBrowserRouter so tests
 * can run the same routes in a memory router (createMemoryRouter) at any URL.
 */
export const APP_ROUTES: RouteObject[] = [
  {
    // Layout route without a path: the header is shared, the matched child page renders in its <Outlet />.
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: ROUTE_PATH.cards, element: <CardsPage /> },
      { path: ROUTE_PATH.grammar, element: <GrammarPage /> },
      // Two URL parameters, read with useParams() in the page, e.g. /grammar/a1/a1-unit-1.
      { path: `${ROUTE_PATH.grammar}/:level/:unit`, element: <GrammarUnitPage /> },
      ...PLACEHOLDER_ROUTES,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
