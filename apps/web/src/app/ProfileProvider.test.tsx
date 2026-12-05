import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { getProfile } from '../content/profileApi';
import { useProfile, type ProfileState } from '../hooks/useProfile';
import { changeLanguage } from '../i18n';
import { ProfileProvider } from './ProfileProvider';

// Keep the real getProfile, but wrap it so tests can count calls, make one fail (like a failed HTTP call)
// or hold one back. The call count starts at 0 in every test (clearMocks in vite.config.ts).
vi.mock('../content/profileApi', async (importOriginal) => {
  const original = await importOriginal<typeof import('../content/profileApi')>();
  return { getProfile: vi.fn(original.getProfile) };
});

function wrapper({ children }: { children: ReactNode }) {
  return <ProfileProvider>{children}</ProfileProvider>;
}

function getLoadedProfile(state: ProfileState) {
  if (state.status !== 'success') {
    throw new Error(`Expected a loaded profile, got "${state.status}"`);
  }
  return state.profile;
}

// Makes the next getProfile call wait until the test calls release(), so the test can look at the
// in-between state (like a slow API response).
function holdNextProfileLoad() {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  vi.mocked(getProfile).mockImplementationOnce(async (language) => {
    await gate;
    const actual =
      await vi.importActual<typeof import('../content/profileApi')>('../content/profileApi');
    return actual.getProfile(language);
  });

  return { release };
}

describe('ProfileProvider + useProfile', () => {
  it('starts in the loading state, then returns the English profile', async () => {
    const { result } = renderHook(() => useProfile(), { wrapper });

    expect(result.current.status).toBe('loading');

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
    const profile = getLoadedProfile(result.current);
    expect(profile.hero.location).toBe('Da Nang, Vietnam');
    expect(profile.experience[0]?.organization).toBe('FPT Software Central Region');
    expect(getProfile).toHaveBeenLastCalledWith('en');
  });

  it('loads once and shares the result with every section', async () => {
    const { result } = renderHook(
      () => ({ hero: useProfile(), projects: useProfile(), contact: useProfile() }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.hero.status).toBe('success');
    });
    expect(getProfile).toHaveBeenCalledTimes(1);
    expect(result.current.projects).toBe(result.current.hero);
    expect(result.current.contact).toBe(result.current.hero);
  });

  it('loads the Vietnamese profile when the language changes', async () => {
    const { result } = renderHook(() => useProfile(), { wrapper });
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    await act(async () => {
      await changeLanguage('vi');
    });

    await waitFor(() => {
      expect(getLoadedProfile(result.current).hero.location).toBe('Đà Nẵng, Việt Nam');
    });
    expect(getLoadedProfile(result.current).experience[0]?.organization).toBe(
      'Công ty TNHH Phần mềm FPT Miền Trung',
    );
    expect(getProfile).toHaveBeenLastCalledWith('vi');
  });

  it('keeps the current content on screen while the next language loads', async () => {
    const { result } = renderHook(() => useProfile(), { wrapper });
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
    const { release } = holdNextProfileLoad();

    await act(async () => {
      await changeLanguage('vi');
    });

    // Vietnamese is still loading: no loading flash, the English content stays.
    expect(getLoadedProfile(result.current).hero.location).toBe('Da Nang, Vietnam');

    release();
    await waitFor(() => {
      expect(getLoadedProfile(result.current).hero.location).toBe('Đà Nẵng, Việt Nam');
    });
  });

  it('shows loading, not the old error, while another language loads after a failure', async () => {
    vi.mocked(getProfile).mockRejectedValueOnce(new Error('Network down'));
    const { result } = renderHook(() => useProfile(), { wrapper });
    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    const { release } = holdNextProfileLoad();

    await act(async () => {
      await changeLanguage('vi');
    });

    expect(result.current.status).toBe('loading');

    release();
    await waitFor(() => {
      expect(getLoadedProfile(result.current).hero.location).toBe('Đà Nẵng, Việt Nam');
    });
  });

  it('starts with the Vietnamese profile when Vietnamese is already selected', async () => {
    await changeLanguage('vi');

    const { result } = renderHook(() => useProfile(), { wrapper });

    await waitFor(() => {
      expect(getLoadedProfile(result.current).skills[3]?.title).toBe('Khác');
    });
  });

  it('reports an error when the profile cannot be loaded', async () => {
    const networkError = new Error('Network down');
    vi.mocked(getProfile).mockRejectedValueOnce(networkError);

    const { result } = renderHook(() => useProfile(), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    if (result.current.status === 'error') {
      expect(result.current.error.message).toBe('Could not load the en profile.');
      expect(result.current.error.cause).toBe(networkError);
    }
  });

  it('fails loudly when used without the provider', () => {
    // React reports the thrown error to console.error; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useProfile())).toThrow(/inside <ProfileProvider>/);
  });
});
