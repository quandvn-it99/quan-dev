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
      // Undo vi.spyOn / vi.fn mocks after every test, even when an assertion fails mid-test.
      restoreMocks: true,
      // Test-only value so tests never depend on a developer's .env.local (see src/lib/config.ts).
      env: {
        VITE_LEARN_URL: 'https://learn.example.test',
      },
    },
  };
});
