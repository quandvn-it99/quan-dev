import type { HtmlTagDescriptor } from 'vite';
import { describe, expect, it } from 'vitest';
import profileEn from '../src/content/data/profile.en.json' with { type: 'json' };
import type { ProfileResponse } from '../src/content/profileTypes.ts';
import en from '../src/i18n/locales/en.json' with { type: 'json' };
import {
  buildHeadTags,
  buildPersonJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  serializeJsonLd,
} from './seoDocuments.ts';

const SITE_URL = 'https://site.example.test/';
const PROFILE: ProfileResponse = profileEn;

function findAttr(
  tags: HtmlTagDescriptor[],
  key: 'name' | 'property' | 'rel',
  value: string,
  attr: string,
) {
  return tags.find((tag) => tag.attrs?.[key] === value)?.attrs?.[attr];
}

function jsonLdOf(tags: HtmlTagDescriptor[]): unknown {
  const children = tags.find((tag) => tag.attrs?.type === 'application/ld+json')?.children;
  if (typeof children !== 'string') {
    throw new Error('JSON-LD script tag not found');
  }
  return JSON.parse(children);
}

describe('buildHeadTags', () => {
  const tags = buildHeadTags(SITE_URL, en.meta, PROFILE);

  it('uses the English title and description from en.json', () => {
    expect(tags.find((tag) => tag.tag === 'title')?.children).toBe(en.meta.title);
    expect(findAttr(tags, 'name', 'description', 'content')).toBe(en.meta.description);
    expect(findAttr(tags, 'property', 'og:title', 'content')).toBe(en.meta.title);
    expect(findAttr(tags, 'property', 'og:description', 'content')).toBe(en.meta.description);
    expect(findAttr(tags, 'property', 'og:image:alt', 'content')).toBe(en.meta.ogImageAlt);
  });

  it('builds every absolute URL from the site URL it is given', () => {
    expect(findAttr(tags, 'rel', 'canonical', 'href')).toBe(SITE_URL);
    expect(findAttr(tags, 'property', 'og:url', 'content')).toBe(SITE_URL);
    expect(findAttr(tags, 'property', 'og:image', 'content')).toBe(
      'https://site.example.test/og-image.jpg',
    );
  });

  it('describes a large 1200×630 preview image', () => {
    expect(findAttr(tags, 'property', 'og:image:width', 'content')).toBe('1200');
    expect(findAttr(tags, 'property', 'og:image:height', 'content')).toBe('630');
    expect(findAttr(tags, 'name', 'twitter:card', 'content')).toBe('summary_large_image');
  });

  it('escapes the title text, which Vite inserts as raw HTML', () => {
    const [title] = buildHeadTags(SITE_URL, { ...en.meta, title: 'A & B <C>' }, PROFILE);

    expect(title?.children).toBe('A &amp; B &lt;C&gt;');
  });

  it('includes the JSON-LD Person built from the profile', () => {
    expect(jsonLdOf(tags)).toEqual(buildPersonJsonLd(PROFILE, SITE_URL));
  });
});

describe('buildPersonJsonLd', () => {
  it('describes the person from the English profile', () => {
    const currentJob = PROFILE.experience.find((item) => item.endDate === null);
    expect(currentJob).toBeDefined();
    expect(PROFILE.hero.avatarUrl).toBe('/images/avatar.webp');

    expect(buildPersonJsonLd(PROFILE, SITE_URL)).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: PROFILE.hero.fullName,
      url: SITE_URL,
      image: 'https://site.example.test/images/avatar.webp',
      jobTitle: currentJob?.role,
      worksFor: { '@type': 'Organization', name: currentJob?.organization },
      knowsAbout: PROFILE.techStack,
      sameAs: [PROFILE.contact.linkedInUrl, PROFILE.contact.githubUrl, PROFILE.contact.facebookUrl],
    });
  });

  it('leaves out empty social links', () => {
    const profile = {
      ...PROFILE,
      contact: { ...PROFILE.contact, facebookUrl: '', githubUrl: '  ' },
    };

    expect(buildPersonJsonLd(profile, SITE_URL).sameAs).toEqual([PROFILE.contact.linkedInUrl]);
  });

  it('leaves out fields that have no data', () => {
    const profile: ProfileResponse = {
      ...PROFILE,
      hero: { ...PROFILE.hero, avatarUrl: null },
      experience: [],
      techStack: [],
      contact: { ...PROFILE.contact, linkedInUrl: '', githubUrl: '', facebookUrl: '' },
    };

    expect(Object.keys(buildPersonJsonLd(profile, SITE_URL))).toEqual([
      '@context',
      '@type',
      'name',
      'alternateName',
      'url',
    ]);
  });

  it('never contains the email or anything like a phone number', () => {
    const json = JSON.stringify(buildPersonJsonLd(PROFILE, SITE_URL));

    expect(json).not.toContain(PROFILE.contact.email);
    expect(json).not.toContain('@type":"ContactPoint');
    expect(json).not.toMatch(/(\+84|\b0)\d{9}\b/);
  });
});

describe('serializeJsonLd', () => {
  it('cannot close the script tag early', () => {
    const text = serializeJsonLd({ name: '</script><script>alert(1)</script>' });

    expect(text).not.toContain('</script>');
    expect(JSON.parse(text)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
});

describe('buildRobotsTxt', () => {
  it('allows everything and points to the sitemap on the site URL', () => {
    expect(buildRobotsTxt(SITE_URL)).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://site.example.test/sitemap.xml\n',
    );
  });
});

describe('buildSitemapXml', () => {
  it('lists the single page of the site', () => {
    expect(buildSitemapXml(SITE_URL)).toBe(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        '    <loc>https://site.example.test/</loc>',
        '  </url>',
        '</urlset>',
        '',
      ].join('\n'),
    );
  });

  it('escapes characters that are special in XML', () => {
    expect(buildSitemapXml('https://site.example.test/?a=1&b=2')).toContain(
      '<loc>https://site.example.test/?a=1&amp;b=2</loc>',
    );
  });
});
