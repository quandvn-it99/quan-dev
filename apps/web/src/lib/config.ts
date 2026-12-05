import { parseLearnUrl } from './parseLearnUrl';

// App settings read from VITE_* environment variables (see apps/web/.env.example).
// Vite replaces import.meta.env.VITE_* with the literal value at build time, so these are public, never secrets.
// vite.config.ts already fails the build when a value is missing; this check also covers `vite dev`.
export const LEARN_URL = parseLearnUrl(import.meta.env.VITE_LEARN_URL);
