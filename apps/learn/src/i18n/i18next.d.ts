import type en from './locales/en.json';

// Gives t('...') compile-time checked keys: a typo in a key fails `pnpm typecheck`.
// en.json is the reference file because English is the default language.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: {
      translation: typeof en;
    };
  }
}
