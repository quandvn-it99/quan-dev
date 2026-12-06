import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEARN_URL } from './config';

describe('LEARN_URL', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('comes from VITE_LEARN_URL (set for tests in vite.config.ts)', () => {
    expect(LEARN_URL).toBe('https://learn.example.test/');
  });

  it('is null when VITE_LEARN_URL is empty, so the link can be hidden', async () => {
    vi.stubEnv('VITE_LEARN_URL', '');
    // config.ts reads the variable once on load: load a fresh copy after changing it.
    vi.resetModules();

    const { LEARN_URL: emptyLearnUrl } = await import('./config');

    expect(emptyLearnUrl).toBeNull();
  });
});
