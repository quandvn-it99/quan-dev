import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { getProfile } from '../content/profileApi';
import { ProfileContext, type ProfileState } from '../hooks/useProfile';
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '../i18n/languages';

type SettledProfile = {
  language: Language;
  state: Exclude<ProfileState, { status: 'loading' }>;
};

// One shared object, so consumers do not re-render just because a new { status: 'loading' } was created.
const LOADING_STATE: ProfileState = { status: 'loading' };

type ProfileProviderProps = {
  children: ReactNode;
};

// Loads the profile once per language for the whole page (like a Scoped service in ASP.NET DI: one instance
// per scope, shared by everyone inside it). Sections read it with useProfile().
export function ProfileProvider({ children }: ProfileProviderProps) {
  const { i18n } = useTranslation();
  const language = isLanguage(i18n.resolvedLanguage) ? i18n.resolvedLanguage : DEFAULT_LANGUAGE;
  const [settled, setSettled] = useState<SettledProfile | null>(null);

  useEffect(() => {
    // Ignore a response that arrives after the language changed again or the provider unmounted
    // (the same job a CancellationToken does for an HttpClient call in C#).
    let isCurrent = true;

    getProfile(language).then(
      (profile) => {
        if (isCurrent) {
          setSettled({ language, state: { status: 'success', profile } });
        }
      },
      (error: unknown) => {
        if (isCurrent) {
          // Message for developers only (console, error tracking), so it is not translated. A section in the
          // 'error' state shows its own text from t() and never renders error.message.
          const loadError = new Error(`Could not load the ${language} profile.`, { cause: error });
          setSettled({ language, state: { status: 'error', error: loadError } });
        }
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [language]);

  let value: ProfileState = LOADING_STATE;
  if (settled !== null) {
    // While another language loads, keep the previous content on screen instead of flashing a loading
    // state; an old error is not kept, so the new attempt shows as loading.
    const isOldError = settled.language !== language && settled.state.status === 'error';
    value = isOldError ? LOADING_STATE : settled.state;
  }

  return <ProfileContext value={value}>{children}</ProfileContext>;
}
