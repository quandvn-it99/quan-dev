import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Header } from './Header';
import { PageBackground } from './PageBackground';

/** Layout of every page: the glowing background, the header with its tabs, then the page the URL points to. */
export function AppShell() {
  return (
    <>
      <PageBackground />
      <Header />
      <main className="page-container pt-9 pb-20">
        <Outlet />
      </main>
      {/* Scrolls to the top when the page changes (a router does not do that by itself). */}
      <ScrollRestoration />
    </>
  );
}
