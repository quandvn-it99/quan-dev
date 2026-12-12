import { defineConfig, devices } from '@playwright/test';

const isCi = process.env.CI !== undefined;

/**
 * Port 4175: 4173 is the web-preview server and 4174 is the e2e server of apps/web, so the three can run side by side.
 */
const PORT = 4175;
const BASE_URL = `http://localhost:${String(PORT)}`;

/** End-to-end tests run against the production build (`vite build` + `vite preview`), like the real site. */
// Playwright only reads a default export from its config file (framework requirement, see .claude/rules/naming.md).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // A stray test.only must never pass CI silently.
  forbidOnly: isCi,
  // No retries: a flaky test should show up as a failure, not be hidden by a second run.
  retries: 0,
  reporter: isCi
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'off',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `pnpm exec vite build && pnpm exec vite preview --port ${String(PORT)} --strictPort`,
    url: BASE_URL,
    // Never reuse a server already on the port: it could be serving an older build.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
