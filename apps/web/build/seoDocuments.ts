// Pure builders for what search engines and link previews read without running JavaScript:
// <head> tags (title, description, canonical, Open Graph, JSON-LD), robots.txt and sitemap.xml.
// Used at build time by build/seoPlugin.ts. No file system or Vite calls here, so tests can pass any input.
import type { HtmlTagDescriptor } from 'vite';
import type { ProfileResponse } from '../src/content/profileTypes.ts';
import { OG_IMAGE_FILE } from './og-image/imageFiles.ts';

/** Page texts from the i18n file (the `meta` group of en.json). */
export type PageMeta = {
  title: string;
  description: string;
  ogImageAlt: string;
};

/** Social preview image in public/, drawn by build/og-image/ (Open Graph recommends 1200×630). */
export const OG_IMAGE_PATH = OG_IMAGE_FILE;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/**
 * Brand name shown by link previews next to the title. Written in 4 places, change them together:
 * here, the logo in src/components/layout/Header.tsx, name/short_name in public/site.webmanifest and the logo
 * drawn on the OG image (build/og-image/drawImages.ts, then redraw the image).
 */
const SITE_NAME = 'nhatquan.dev';

/** Escapes text for HTML/XML content and attribute values. */
export function escapeMarkup(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * schema.org Person for search engines. Built from the English profile.
 * No email and no phone number on purpose (see docs/DECISIONS.md, the site and repository are public).
 */
export function buildPersonJsonLd(
  profile: ProfileResponse,
  siteUrl: string,
): Record<string, unknown> {
  const { hero, experience, techStack, contact } = profile;
  const currentJob = experience.find((item) => item.endDate === null);
  const sameAs = [contact.linkedInUrl, contact.githubUrl, contact.facebookUrl].filter(
    (url) => url.trim() !== '',
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: hero.fullName,
    alternateName: hero.displayName,
    url: siteUrl,
    ...(hero.avatarUrl === null ? {} : { image: new URL(hero.avatarUrl, siteUrl).href }),
    ...(currentJob === undefined
      ? {}
      : {
          jobTitle: currentJob.role,
          worksFor: { '@type': 'Organization', name: currentJob.organization },
        }),
    ...(techStack.length > 0 ? { knowsAbout: techStack } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/** JSON for an inline <script>: "<" is escaped so data can never close the script tag early. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

/** Tags injected into <head> of index.html. Crawlers see the English texts; the page updates them per language. */
export function buildHeadTags(
  siteUrl: string,
  meta: PageMeta,
  profile: ProfileResponse,
): HtmlTagDescriptor[] {
  const ogImageUrl = new URL(OG_IMAGE_PATH, siteUrl).href;
  const property = (name: string, content: string): HtmlTagDescriptor => ({
    tag: 'meta',
    attrs: { property: name, content },
    injectTo: 'head',
  });

  return [
    // Vite escapes attribute values but not children, so the title text is escaped here.
    { tag: 'title', children: escapeMarkup(meta.title), injectTo: 'head' },
    { tag: 'meta', attrs: { name: 'description', content: meta.description }, injectTo: 'head' },
    { tag: 'link', attrs: { rel: 'canonical', href: siteUrl }, injectTo: 'head' },
    property('og:type', 'website'),
    property('og:site_name', SITE_NAME),
    property('og:title', meta.title),
    property('og:description', meta.description),
    property('og:url', siteUrl),
    property('og:image', ogImageUrl),
    property('og:image:width', String(OG_IMAGE_WIDTH)),
    property('og:image:height', String(OG_IMAGE_HEIGHT)),
    property('og:image:alt', meta.ogImageAlt),
    property('og:locale', 'en_US'),
    property('og:locale:alternate', 'vi_VN'),
    // X (Twitter) reads title, description and image from og:* when twitter:* is missing.
    {
      tag: 'meta',
      attrs: { name: 'twitter:card', content: 'summary_large_image' },
      injectTo: 'head',
    },
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      children: serializeJsonLd(buildPersonJsonLd(profile, siteUrl)),
      injectTo: 'head',
    },
  ];
}

export function buildRobotsTxt(siteUrl: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('sitemap.xml', siteUrl).href}`,
    '',
  ].join('\n');
}

/** One URL: both languages share the same address (see docs/DECISIONS.md, no hreflang). No lastmod on purpose. */
export function buildSitemapXml(siteUrl: string): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${escapeMarkup(siteUrl)}</loc>`,
    '  </url>',
    '</urlset>',
    '',
  ].join('\n');
}
