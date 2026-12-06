import type { HtmlTagDescriptor, IndexHtmlTransformContext, Plugin, Rollup } from 'vite';
import { describe, expect, it, vi } from 'vitest';
import en from '../src/i18n/locales/en.json' with { type: 'json' };
import { seoPlugin } from './seoPlugin.ts';

const SITE_URL = 'https://site.example.test/';

function transformHtml(plugin: Plugin, path: string) {
  const hook = plugin.transformIndexHtml;
  if (typeof hook !== 'function') {
    throw new Error('seoPlugin must define transformIndexHtml as a function');
  }
  const context: IndexHtmlTransformContext = { path, filename: `/project${path}` };
  // The hook does not use `this` (Vite passes a minimal plugin context).
  return hook.call(
    {} as ThisParameterType<typeof hook>,
    '<html><head></head><body></body></html>',
    context,
  );
}

describe('seoPlugin', () => {
  it('adds the SEO tags to the site page', async () => {
    const tags = (await transformHtml(
      seoPlugin(() => SITE_URL),
      '/index.html',
    )) as HtmlTagDescriptor[];

    expect(tags.find((tag) => tag.tag === 'title')?.children).toBe(en.meta.title);
    expect(tags.find((tag) => tag.attrs?.rel === 'canonical')?.attrs?.href).toBe(SITE_URL);
  });

  it('leaves tool pages such as the image tool untouched, without reading VITE_SITE_URL', async () => {
    const getSiteUrl = vi.fn(() => SITE_URL);

    const result = await transformHtml(seoPlugin(getSiteUrl), '/build/og-image/index.html');

    expect(result).toBeUndefined();
    expect(getSiteUrl).not.toHaveBeenCalled();
  });

  it('emits robots.txt and sitemap.xml with the site URL', () => {
    const hook = seoPlugin(() => SITE_URL).generateBundle;
    if (typeof hook !== 'function') {
      throw new Error('seoPlugin must define generateBundle as a function');
    }
    const emitFile = vi.fn<Rollup.PluginContext['emitFile']>(() => 'reference-id');
    const pluginContext = { emitFile } as unknown as Rollup.PluginContext;

    void hook.call(pluginContext, {} as Rollup.NormalizedOutputOptions, {}, true);

    const files = new Map<string | undefined, unknown>();
    for (const [file] of emitFile.mock.calls) {
      files.set(file.fileName, file.type === 'asset' ? file.source : undefined);
    }
    expect([...files.keys()]).toEqual(['robots.txt', 'sitemap.xml']);
    expect(files.get('robots.txt')).toContain(`Sitemap: ${SITE_URL}sitemap.xml`);
    expect(files.get('sitemap.xml')).toContain(`<loc>${SITE_URL}</loc>`);
  });
});
