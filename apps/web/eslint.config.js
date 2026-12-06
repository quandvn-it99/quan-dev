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

/**
 * Motion exports that render or carry Motion's core. A static import of any of them outside RevealMotion.tsx puts
 * ~13 kB gzip of Motion back into the first JavaScript file (docs/DECISIONS.md, task 12b). `motion` (motion.*) is
 * blocked everywhere: it brings every feature, and LazyMotion strict only throws outside production.
 */
const MOTION_RENDERING_IMPORTS = ['motion', 'm', 'LazyMotion', 'domAnimation', 'domMax'];

const MOTION_MESSAGE =
  'Animate through <Reveal> (src/components/ui/Reveal.tsx): m.*, LazyMotion and Motion features live only in ' +
  'RevealMotion.tsx, a lazy chunk. motion.* is never allowed.';

/**
 * Options for no-restricted-imports. A file-specific block replaces the whole options, so every block builds them
 * here: the content/data pattern is never lost when only the Motion names change.
 * Profile content is read only through src/content/profileApi.ts (useProfile in components), so Phase 3 can swap
 * the JSON files for the API without touching components. no-restricted-imports covers static `import … from`;
 * NO_DYNAMIC_CONTENT_DATA_IMPORT and NO_TEMPLATE_DYNAMIC_IMPORT cover import().
 */
function restrictedImports(motionImportNames) {
  return [
    'error',
    {
      paths: [
        { name: 'motion/react', importNames: motionImportNames, message: MOTION_MESSAGE },
        { name: 'motion/react-client', message: MOTION_MESSAGE },
        { name: 'framer-motion', message: 'Import from motion/react. ' + MOTION_MESSAGE },
      ],
      patterns: [
        {
          group: ['**/content/data/*', './data/*'],
          message: 'Use useProfile() (src/hooks/useProfile.ts) instead of importing content JSON.',
        },
      ],
    },
  ];
}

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
      'no-restricted-syntax': [
        'error',
        NAMED_EXPORTS_ONLY,
        NO_DYNAMIC_CONTENT_DATA_IMPORT,
        NO_TEMPLATE_DYNAMIC_IMPORT,
      ],
      // Content JSON only through useProfile(), Motion only through <Reveal> (see restrictedImports above).
      'no-restricted-imports': restrictedImports(MOTION_RENDERING_IMPORTS),
    },
  },

  {
    // The lazily loaded animated half of <Reveal>: the one file allowed to import Motion's m, LazyMotion and features.
    files: ['src/components/ui/RevealMotion.tsx'],
    rules: {
      'no-restricted-imports': restrictedImports(['motion']),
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
    // Playwright tests are not app code: they may read the content JSON (the hero name tells them the profile has
    // loaded). Like build/ above, this turns off the whole rule for e2e/.
    files: ['e2e/**/*.ts'],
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
