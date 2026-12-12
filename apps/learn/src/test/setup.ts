import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { i18n } from '../i18n';
import { installMatchMediaStub, setPrefersReducedMotion } from './reducedMotion';

// jsdom has no scrolling: ScrollRestoration (AppShell) calls window.scrollTo and jsdom would print "Not implemented".
window.scrollTo = vi.fn();

// jsdom has no matchMedia. Reduced motion is the default in tests, so card animations do not run (and do not make
// tests wait for an exit animation); a test that needs the animation calls setPrefersReducedMotion(false).
installMatchMediaStub();

beforeEach(async () => {
  window.localStorage.clear();
  await i18n.changeLanguage('en');
  setPrefersReducedMotion(true);
});

afterEach(() => {
  cleanup();
});
