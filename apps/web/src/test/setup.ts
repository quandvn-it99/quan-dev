import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { i18n } from '../i18n';
import { DEFAULT_LANGUAGE } from '../i18n/languages';

beforeEach(async () => {
  window.localStorage.clear();
  // Direct call on purpose: reset without saving to localStorage (changeLanguage() from src/i18n would save it).
  await i18n.changeLanguage(DEFAULT_LANGUAGE);
});

afterEach(() => {
  cleanup();
});
