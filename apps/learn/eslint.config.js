import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const NAMED_EXPORTS_ONLY = {
  selector: 'ExportDefaultDeclaration',
  message: 'Use named exports (see .claude/rules/naming.md).',
};

// import('./data/…') or import('…/content/data/…'). An esquery regex cannot contain "/", so it is written \x2f.
const NO_DYNAMIC_CONTENT_DATA_IMPORT = {
  selector: 'ImportExpression[source.value=/(content|^\\.)\\x2fdata\\x2f/]',
  message:
    'Read learning content through src/content/contentApi.ts (getVocabulary…), not the JSON files.',
};

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results']),

  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: globals.node,
    },
  },

  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      // Props and data shapes use `type` (see .claude/rules/frontend.md).
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      'no-restricted-syntax': ['error', NAMED_EXPORTS_ONLY, NO_DYNAMIC_CONTENT_DATA_IMPORT],
      // Content JSON only through contentApi.ts, so Phase 3 can swap the JSON files for the API without touching
      // components (no-restricted-imports covers `import … from`, NO_DYNAMIC_CONTENT_DATA_IMPORT covers import()).
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/content/data/*', './data/*'],
              message:
                'Read learning content through src/content/contentApi.ts (getVocabulary…), not the JSON files.',
            },
          ],
        },
      ],
    },
  },

  {
    // The single place allowed to load content JSON (dynamically, one chunk per file).
    files: ['src/content/contentApi.ts'],
    rules: {
      'no-restricted-syntax': ['error', NAMED_EXPORTS_ONLY],
    },
  },

  {
    // Tests that check the content files themselves may read them directly.
    files: ['src/content/**/*.test.ts'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },

  {
    // Module augmentation (e.g. src/i18n/i18next.d.ts) only works with `interface`.
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/consistent-type-definitions': 'off',
    },
  },

  {
    // Config files whose tool reads a default export.
    files: ['vite.config.ts', 'eslint.config.js', 'playwright.config.ts'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },

  prettierConfig,
]);
