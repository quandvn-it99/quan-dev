import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { APP_ROUTES } from './router';

// Created once when the module loads (React Router's recommended setup), not on every render.
const router = createBrowserRouter(APP_ROUTES);

export function App() {
  return <RouterProvider router={router} />;
}
