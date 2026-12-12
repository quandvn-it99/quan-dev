import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { i18n } from '../i18n';

// jsdom has no scrolling: ScrollRestoration (AppShell) calls window.scrollTo and jsdom would print "Not implemented".
window.scrollTo = vi.fn();

beforeEach(async () => {
  window.localStorage.clear();
  await i18n.changeLanguage('en');
});

afterEach(() => {
  cleanup();
});
