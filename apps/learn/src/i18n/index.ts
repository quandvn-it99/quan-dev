import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import vi from './locales/vi.json';

const DEFAULT_LANGUAGE = 'en';

const resources = {
  en: { translation: en },
  // `satisfies` makes typecheck fail when vi.json is missing a key that en.json has.
  vi: { translation: vi satisfies typeof en },
};

void i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  // Both languages are bundled, so init can finish synchronously before the first render.
  initAsync: false,
  interpolation: {
    // React already escapes rendered strings.
    escapeValue: false,
  },
});

export { i18n };
