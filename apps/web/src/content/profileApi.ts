import type { Language } from '../i18n/languages';
import type { ProfileResponse } from './profileTypes';

// The only place that knows where profile content comes from (like a repository in C#).
// Today: bundled JSON, loaded lazily per language, so each file is its own chunk and arrives asynchronously,
// the same way an HTTP response would.
// Phase 3: replace the body of getProfile with fetch(`${API_URL}/api/profile?lang=${language}`);
// useProfile() and every component stay unchanged.
//
// The Record type checks both JSON files against ProfileResponse at compile time, but only one way: a missing
// field or a wrong type fails typecheck, while an EXTRA field in the JSON passes (TypeScript checks excess
// properties only on object literals, not on imported JSON). profileData.test.ts only compares en with vi, so
// a field added to both files but not to ProfileResponse goes unnoticed: update profileTypes.ts too.
const PROFILE_LOADERS: Record<Language, () => Promise<ProfileResponse>> = {
  en: async () => (await import('./data/profile.en.json')).default,
  vi: async () => (await import('./data/profile.vi.json')).default,
};

export async function getProfile(language: Language): Promise<ProfileResponse> {
  return await PROFILE_LOADERS[language]();
}
