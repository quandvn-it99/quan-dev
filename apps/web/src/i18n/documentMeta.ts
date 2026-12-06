import type { i18n as I18n } from 'i18next';

/**
 * Keeps the document in the active language: <html lang> (screen readers, WCAG 3.1.1), the tab title and
 * the meta description. index.html starts with the English values (build/seoPlugin.ts), which is what
 * link previews and crawlers that do not run JavaScript see.
 */
export function applyDocumentMeta(i18n: I18n, language: string): void {
  document.documentElement.lang = language;
  document.title = i18n.t('meta.title');
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', i18n.t('meta.description'));
}
