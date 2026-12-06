// Pure checks for URL settings in VITE_* variables, shared by the browser (src/lib/config.ts) and the build
// (vite.config.ts and build/seoPlugin.ts, run in Node). Keep this file free of import.meta.env and DOM APIs.

export type UrlVariableName = 'VITE_LEARN_URL' | 'VITE_SITE_URL';

/** Returns the normalized absolute http(s) URL, or throws a message that names the variable. */
export function parseEnvUrl(variableName: UrlVariableName, value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(
      `${variableName} is not set. Copy apps/web/.env.example to apps/web/.env.local, or set it in the build environment.`,
    );
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${variableName} must be an absolute URL, got "${value}".`);
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error(`${variableName} must use http or https, got "${value}".`);
  }

  return url.href;
}

/**
 * Like parseEnvUrl, but a missing or blank value means "feature off" and returns null.
 * A value that is set must still be a valid http(s) URL: a typo fails the build instead of hiding the feature.
 */
export function parseOptionalEnvUrl(variableName: UrlVariableName, value: unknown): string | null {
  if (value === undefined || (typeof value === 'string' && value.trim() === '')) {
    return null;
  }

  return parseEnvUrl(variableName, value);
}

/**
 * The public address of this site (canonical, og:url, og:image, sitemap). Only an origin is accepted,
 * so the result always ends with "/" and paths can be appended without a double slash.
 */
export function parseSiteUrl(value: unknown): string {
  const href = parseEnvUrl('VITE_SITE_URL', value);
  const url = new URL(href);

  if (url.pathname !== '/' || url.search !== '' || url.hash !== '') {
    throw new Error(
      `VITE_SITE_URL must be the site origin only (e.g. https://example.com), got "${String(value)}".`,
    );
  }

  // Built from the origin, not href: href keeps an empty "?" or "#" and "user:pass@", which must never end up in
  // canonical, og:url or the sitemap.
  return `${url.origin}/`;
}
