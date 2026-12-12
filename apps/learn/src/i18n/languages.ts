export const SUPPORTED_LANGUAGES = ['en', 'vi'] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

export const LANGUAGE_STORAGE_KEY = 'quandev.language';

// Each language is named in its own language (endonym), so these are never translated.
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  vi: 'Tiếng Việt',
};

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && SUPPORTED_LANGUAGES.some((language) => language === value);
}

// localStorage can throw (storage disabled, some private modes), so every access is guarded.
export function getStoredLanguage(): Language | null {
  try {
    const storedValue = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(storedValue) ? storedValue : null;
  } catch {
    return null;
  }
}

export function storeLanguage(language: Language): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Storage unavailable: the choice still applies for this visit.
  }
}

// Priority: saved choice > default English (see docs/DECISIONS.md). Browser language is ignored on purpose.
export function getInitialLanguage(): Language {
  return getStoredLanguage() ?? DEFAULT_LANGUAGE;
}
