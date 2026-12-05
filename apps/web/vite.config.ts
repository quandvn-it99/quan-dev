/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { parseLearnUrl } from './src/lib/parseLearnUrl.ts';

export default defineConfig(({ command, mode }) => {
  if (command === 'build') {
    // Vite bakes VITE_* into the bundle, so a missing value would only show up as a blank page in the browser.
    // Check here so `vite build` fails instead (like ValidateOnStart() for options in ASP.NET).
    // loadEnv reads .env files in this folder plus VITE_* variables from the build environment (CI, hosting).
    parseLearnUrl(loadEnv(mode, import.meta.dirname, 'VITE_').VITE_LEARN_URL);
  }

  return {
    plugins: [react(), tailwindcss()],
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      globals: false,
      // Both run before every test (so they also clean up after a test that failed mid-way):
      // - restoreMocks: puts back the original of every vi.spyOn (e.g. console.error). Does not touch vi.fn().
      // - clearMocks: empties the call history (mock.calls, toHaveBeenCalledTimes) of every vi.fn / vi.spyOn,
      //   but keeps implementations, including unused mock…Once() values. Default in Vitest 5, set here on purpose.
      restoreMocks: true,
      clearMocks: true,
      // Test-only value so tests never depend on a developer's .env.local (see src/lib/config.ts).
      env: {
        VITE_LEARN_URL: 'https://learn.example.test',
      },
    },
  };
});
