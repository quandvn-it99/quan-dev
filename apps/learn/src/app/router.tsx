import type { RouteObject } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { NotFoundPage } from '../components/layout/NotFoundPage';
import { PlaceholderPage } from '../components/layout/PlaceholderPage';
import { NAV_ITEMS, ROUTE_PATH } from '../content/navigation';
import { CardsPage } from '../features/cards';
import { HomePage } from '../features/home';

// Every tab except home and cards has no page yet: each later task replaces its placeholder with the real page.
const PLACEHOLDER_ROUTES = NAV_ITEMS.filter(
  (item) => item.path !== ROUTE_PATH.home && item.path !== ROUTE_PATH.cards,
).map((item): RouteObject => ({
  path: item.path,
  element: <PlaceholderPage titleKey={item.labelKey} />,
}));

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
      ...PLACEHOLDER_ROUTES,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
