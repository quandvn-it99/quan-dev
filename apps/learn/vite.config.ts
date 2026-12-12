import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // e2e/*.spec.ts are Playwright tests (pnpm test:e2e): Vitest would pick them up by their .spec name.
    exclude: [...configDefaults.exclude, 'e2e/**'],
    globals: false,
    // Same mock cleanup as apps/web (see .claude/rules/testing.md).
    restoreMocks: true,
    clearMocks: true,
  },
});
