import { defineConfig, devices } from '@playwright/test';

const isCi = process.env.CI !== undefined;

/**
 * Port 4174, not 4173: 4173 belongs to `pnpm --filter web preview` (web-preview in .claude/launch.json), and a
 * preview left running there would otherwise be tested instead of the fresh build.
 */
const PORT = 4174;
const BASE_URL = `http://localhost:${String(PORT)}`;

/**
 * End-to-end tests run against the production build (`vite build` + `vite preview`), like the real site.
 * Vite reads VITE_LEARN_URL / VITE_SITE_URL from .env.local on a developer machine and from the workflow env in CI.
 */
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
    // The trace (DOM snapshots, console, network) is kept only for failed tests: CI uploads it as an artifact.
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
    // `vite build` only (no `tsc -b`): type checking has its own CI step. `pnpm exec` finds vite in node_modules/.bin
    // even when Playwright is started without it on PATH (e.g. the VS Code extension).
    command: `pnpm exec vite build && pnpm exec vite preview --port ${String(PORT)} --strictPort`,
    url: BASE_URL,
    // Never reuse a server already on the port: it could be serving an older build.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
