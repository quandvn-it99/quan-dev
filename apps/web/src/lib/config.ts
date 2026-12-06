import { parseEnvUrl } from './parseEnvUrl';

// App settings read from VITE_* environment variables (see apps/web/.env.example).
// Vite replaces import.meta.env.VITE_* with the literal value at build time, so these are public, never secrets.
// vite.config.ts already fails the build when a value is missing; this check also covers `vite dev`.
// VITE_SITE_URL is not here: only the build uses it (build/seoPlugin.ts), nothing in the bundle reads it.
export const LEARN_URL = parseEnvUrl('VITE_LEARN_URL', import.meta.env.VITE_LEARN_URL);
