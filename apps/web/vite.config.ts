import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { configDefaults } from 'vitest/config';
import { imageToolPlugin } from './build/imageToolPlugin.ts';
import { seoPlugin } from './build/seoPlugin.ts';
import { parseOptionalEnvUrl, parseSiteUrl } from './src/lib/parseEnvUrl.ts';

export default defineConfig(({ command, mode }) => {
  // loadEnv reads .env files in this folder plus VITE_* variables from the build environment (CI, hosting).
  const env = loadEnv(mode, import.meta.dirname, 'VITE_');

  if (command === 'build') {
    // Vite bakes VITE_* into the bundle, so a wrong value would only show up as a blank page in the browser.
    // Check here so `vite build` fails instead (like ValidateOnStart() for options in ASP.NET).
    // VITE_LEARN_URL may be empty (link hidden until Phase 2), but a value that is set must be a valid URL.
    parseOptionalEnvUrl('VITE_LEARN_URL', env.VITE_LEARN_URL);
    parseSiteUrl(env.VITE_SITE_URL);
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      seoPlugin(() => parseSiteUrl(env.VITE_SITE_URL)),
      // `vite dev` only: lets build/og-image/ save its images into public/.
      imageToolPlugin(),
    ],
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      // e2e/*.spec.ts are Playwright tests (pnpm test:e2e): Vitest would pick them up by their .spec name.
      exclude: [...configDefaults.exclude, 'e2e/**'],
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
