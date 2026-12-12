import { render, type RenderResult } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { APP_ROUTES } from '../app/router';

/**
 * Renders the whole app (header, tabs, pages) at `path` with the real route table, in a memory router: each test
 * gets its own history instead of sharing the jsdom URL.
 */
export function renderRoute(path: string): RenderResult {
  const router = createMemoryRouter(APP_ROUTES, { initialEntries: [path] });

  return render(<RouterProvider router={router} />);
}
