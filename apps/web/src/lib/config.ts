import { parseOptionalEnvUrl } from './parseEnvUrl';

// App settings read from VITE_* environment variables (see apps/web/.env.example).
// Vite replaces import.meta.env.VITE_* with the literal value at build time, so these are public, never secrets.
// vite.config.ts already fails the build when a value is invalid; this check also covers `vite dev`.
// VITE_SITE_URL is not here: only the build uses it (build/seoPlugin.ts), nothing in the bundle reads it.

/**
 * Address of the English practice site, or null while it does not exist yet (Phase 2): leave VITE_LEARN_URL empty
 * and the header hides the "Practice English" link instead of sending visitors to a domain that does not resolve.
 */
export const LEARN_URL = parseOptionalEnvUrl('VITE_LEARN_URL', import.meta.env.VITE_LEARN_URL);
