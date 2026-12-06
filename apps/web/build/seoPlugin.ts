// Vite plugin: puts the SEO tags into index.html and writes robots.txt + sitemap.xml next to it in dist/.
// Texts come from en.json (`meta` group) and the English profile, so there is one source for each value;
// link previews and most crawlers do not run JavaScript, so they always see English.
// At runtime src/i18n/documentMeta.ts switches title and description when the visitor changes language.
import type { Plugin } from 'vite';
import profileEn from '../src/content/data/profile.en.json' with { type: 'json' };
import type { ProfileResponse } from '../src/content/profileTypes.ts';
import en from '../src/i18n/locales/en.json' with { type: 'json' };
import { buildHeadTags, buildRobotsTxt, buildSitemapXml } from './seoDocuments.ts';

// Type check: the JSON file must match the API shape (same check as src/content/profileApi.ts).
const PROFILE: ProfileResponse = profileEn;

/**
 * @param getSiteUrl returns the checked VITE_SITE_URL (parseSiteUrl). Called only when a page or the bundle is
 * produced, so `vite dev` and `vite build` fail with a clear message when it is missing, but Vitest (which loads
 * this config without producing a page) does not need the variable.
 */
export function seoPlugin(getSiteUrl: () => string): Plugin {
  return {
    name: 'quandev-seo',
    transformIndexHtml(_html, context) {
      // Only the site itself; tool pages such as build/og-image/index.html (served by `vite dev`) get nothing.
      if (context.path !== '/index.html') {
        return;
      }
      return buildHeadTags(getSiteUrl(), en.meta, PROFILE);
    },
    generateBundle() {
      const siteUrl = getSiteUrl();
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobotsTxt(siteUrl) });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemapXml(siteUrl) });
    },
  };
}
