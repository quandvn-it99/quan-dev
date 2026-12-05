// vite/client types come from tsconfig.app.json ("types"); this file only adds the project's own variables.
// Types for the VITE_* variables read through import.meta.env (values come from .env.local or the build environment).
// Optional on purpose: a missing variable is a real possibility that src/lib/config.ts must handle.
interface ImportMetaEnv {
  readonly VITE_LEARN_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
