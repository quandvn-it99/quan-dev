// Pure check shared by the browser (src/lib/config.ts) and the build (vite.config.ts, runs in Node).
// Keep it free of import.meta.env and DOM APIs so both sides can import it.

export function parseLearnUrl(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(
      'VITE_LEARN_URL is not set. Copy apps/web/.env.example to apps/web/.env.local, or set it in the build environment.',
    );
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`VITE_LEARN_URL must be an absolute URL, got "${value}".`);
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error(`VITE_LEARN_URL must use http or https, got "${value}".`);
  }

  return url.href;
}
