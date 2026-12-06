import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { applyDocumentMeta } from './documentMeta';
import {
  DEFAULT_LANGUAGE,
  getInitialLanguage,
  storeLanguage,
  SUPPORTED_LANGUAGES,
  type Language,
} from './languages';
import en from './locales/en.json';
import vi from './locales/vi.json';

const resources = {
  en: { translation: en },
  // `satisfies` makes typecheck fail when vi.json is missing a key that en.json has.
  vi: { translation: vi satisfies typeof en },
};

// Registered before init so the initial language (from localStorage) also reaches <html lang> and the title.
i18n.on('languageChanged', (language) => {
  applyDocumentMeta(i18n, language);
});

void i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: SUPPORTED_LANGUAGES,
  // Both languages are bundled, so init can finish synchronously before the first render.
  initAsync: false,
  interpolation: {
    // React already escapes rendered strings.
    escapeValue: false,
  },
});

// Only an explicit user choice is saved, so visitors who never choose keep following DEFAULT_LANGUAGE.
export async function changeLanguage(language: Language): Promise<void> {
  storeLanguage(language);
  await i18n.changeLanguage(language);
}

export { i18n };
