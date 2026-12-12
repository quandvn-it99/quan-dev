import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Header } from './Header';

/** Layout of every page: the header with its tabs, then the page the URL points to (<Outlet />). */
export function AppShell() {
  return (
    <>
      <Header />
      <main className="page-container page-section">
        <Outlet />
      </main>
      {/* Scrolls to the top when the page changes (a router does not do that by itself). */}
      <ScrollRestoration />
    </>
  );
}
