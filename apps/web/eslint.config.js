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

// import('…/content/data/…') or import('./data/…'). esquery regexes cannot contain "/", so "." stands for it.
const NO_DYNAMIC_CONTENT_DATA_IMPORT = {
  selector: 'ImportExpression[source.value=/(content|^\\.).data./]',
  message: 'Use useProfile() (src/hooks/useProfile.ts) instead of importing content JSON.',
};

// import(`./data/profile.${language}.json`) has no fixed path to check, so a template literal is blocked too.
const NO_TEMPLATE_DYNAMIC_IMPORT = {
  selector: "ImportExpression[source.type='TemplateLiteral']",
  message:
    'import() with a template literal cannot be checked; use a plain string path (content JSON: useProfile()).',
};

export default defineConfig([
  globalIgnores(['dist', 'coverage']),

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
      'no-restricted-syntax': [
        'error',
        NAMED_EXPORTS_ONLY,
        NO_DYNAMIC_CONTENT_DATA_IMPORT,
        NO_TEMPLATE_DYNAMIC_IMPORT,
      ],
      // Profile content is read only through src/content/profileApi.ts (useProfile in components),
      // so Phase 3 can swap the JSON files for the API without touching components.
      // no-restricted-imports covers static `import … from`; NO_DYNAMIC_CONTENT_DATA_IMPORT and
      // NO_TEMPLATE_DYNAMIC_IMPORT cover import().
      'no-restricted-imports': [
        'error',
        {
          // The page animates with m.* inside <LazyMotion strict> (src/components/ui/RevealMotion.tsx). motion.* would pull
          // every Motion feature into the first JavaScript file; LazyMotion strict only throws outside production,
          // so the import is blocked here to fail `pnpm lint` and CI as well.
          paths: [
            {
              name: 'motion/react',
              importNames: ['motion'],
              message:
                'Use m.* from motion/react (inside LazyMotion, see RevealMotion.tsx), not motion.*.',
            },
            {
              name: 'motion/react-client',
              message:
                'Use m.* from motion/react (inside LazyMotion, see RevealMotion.tsx), not motion.*.',
            },
            {
              name: 'framer-motion',
              message: 'Import from motion/react and use m.*.',
            },
          ],
          patterns: [
            {
              group: ['**/content/data/*', './data/*'],
              message:
                'Use useProfile() (src/hooks/useProfile.ts) instead of importing content JSON.',
            },
          ],
        },
      ],
    },
  },

  {
    // The single place allowed to load content JSON (dynamically, one chunk per language).
    files: ['src/content/profileApi.ts'],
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
    // Build-time code (SEO tags, social preview image) reads the English content directly: crawlers and link
    // previews do not run JavaScript, so the text must be in index.html / the PNG before the page loads.
    // Nothing in src/ imports from build/, so this does not open a way around useProfile() in the app.
    // This turns off the whole rule for build/, not only the content/data pattern: a pattern added to
    // no-restricted-imports later is NOT checked in build/ unless it is repeated here.
    files: ['build/**/*.ts'],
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
    files: ['vite.config.ts', 'eslint.config.js'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },

  prettierConfig,
]);
