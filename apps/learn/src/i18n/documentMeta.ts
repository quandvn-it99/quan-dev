import type { i18n as I18n } from 'i18next';

/**
 * Keeps the document in the active language: <html lang> (screen readers, WCAG 3.1.1) and the tab title.
 * index.html starts with the English values, which is what a browser shows before JavaScript runs.
 */
export function applyDocumentMeta(i18n: I18n, language: string): void {
  document.documentElement.lang = language;
  document.title = i18n.t('meta.title');
}
