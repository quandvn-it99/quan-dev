import { createContext, useContext } from 'react';
import type { ProfileResponse } from '../content/profileTypes';

// Discriminated union: check `status` first, then TypeScript knows which other fields exist.
export type ProfileState =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; profile: ProfileResponse };

// Filled by <ProfileProvider> (src/app/ProfileProvider.tsx); null means "no provider above this component".
export const ProfileContext = createContext<ProfileState | null>(null);

// Profile content in the current UI language. Every section calls this; the provider loads the data once
// and shares it. Components never import the JSON files (ESLint blocks it).
export function useProfile(): ProfileState {
  const state = useContext(ProfileContext);
  if (state === null) {
    throw new Error('useProfile() must be used inside <ProfileProvider> (see src/app/App.tsx).');
  }
  return state;
}
