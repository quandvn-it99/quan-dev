import { describe, expect, it } from 'vitest';
import { parseEnvUrl, parseOptionalEnvUrl, parseSiteUrl } from './parseEnvUrl';

describe('parseEnvUrl', () => {
  it('accepts an absolute https URL', () => {
    expect(parseEnvUrl('VITE_LEARN_URL', 'https://learn.example.com')).toBe(
      'https://learn.example.com/',
    );
  });

  it('accepts an http URL for local development', () => {
    expect(parseEnvUrl('VITE_LEARN_URL', 'http://localhost:5174')).toBe('http://localhost:5174/');
  });

  it.each([undefined, '', '   '])('explains how to set the variable when it is %j', (value) => {
    expect(() => parseEnvUrl('VITE_LEARN_URL', value)).toThrow(/VITE_LEARN_URL is not set/);
  });

  it('names the variable that is wrong', () => {
    expect(() => parseEnvUrl('VITE_SITE_URL', undefined)).toThrow(/VITE_SITE_URL is not set/);
  });

  it('rejects a value that is not an absolute URL', () => {
    expect(() => parseEnvUrl('VITE_LEARN_URL', 'learn.example.com')).toThrow(/absolute URL/);
  });

  it('rejects protocols other than http and https', () => {
    expect(() => parseEnvUrl('VITE_LEARN_URL', 'javascript:alert(1)')).toThrow(/http or https/);
  });
});

describe('parseOptionalEnvUrl', () => {
  it.each([undefined, '', '   '])('returns null (feature off) when the value is %j', (value) => {
    expect(parseOptionalEnvUrl('VITE_LEARN_URL', value)).toBeNull();
  });

  it('returns the normalized URL when the value is set', () => {
    expect(parseOptionalEnvUrl('VITE_LEARN_URL', 'https://learn.example.com')).toBe(
      'https://learn.example.com/',
    );
  });

  it.each([
    ['not an absolute URL', 'learn.example.com', /absolute URL/],
    ['not http or https', 'javascript:alert(1)', /http or https/],
  ])('still rejects a value that is set but %s', (_case, value, message) => {
    expect(() => parseOptionalEnvUrl('VITE_LEARN_URL', value)).toThrow(message);
  });

  it('rejects a value that is not a string', () => {
    expect(() => parseOptionalEnvUrl('VITE_LEARN_URL', 42)).toThrow(/VITE_LEARN_URL is not set/);
  });
});

describe('parseSiteUrl', () => {
  it.each(['https://site.example.test', 'https://site.example.test/'])(
    'returns the origin with a trailing slash for %j',
    (value) => {
      expect(parseSiteUrl(value)).toBe('https://site.example.test/');
    },
  );

  it('keeps a port for local preview builds', () => {
    expect(parseSiteUrl('http://localhost:4173')).toBe('http://localhost:4173/');
  });

  it.each([
    ['an empty query', 'https://site.example.test/?'],
    ['an empty fragment', 'https://site.example.test/#'],
    ['credentials', 'https://user:pass@site.example.test'],
    ['upper case and a default port', 'HTTPS://Site.Example.Test:443'],
  ])('keeps only the origin when the value has %s', (_case, value) => {
    expect(parseSiteUrl(value)).toBe('https://site.example.test/');
  });

  it('explains how to set the variable when it is missing', () => {
    expect(() => parseSiteUrl(undefined)).toThrow(/VITE_SITE_URL is not set/);
  });

  it.each([
    'https://site.example.test/cv',
    'https://site.example.test/?ref=1',
    'https://site.example.test/#top',
  ])('rejects %j because only the origin is allowed', (value) => {
    expect(() => parseSiteUrl(value)).toThrow(/origin only/);
  });
});
