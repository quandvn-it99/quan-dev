import { describe, expect, it } from 'vitest';
import { isSameOrigin } from './imageToolPlugin.ts';

describe('isSameOrigin', () => {
  it('accepts the image tool page of the same dev server', () => {
    expect(isSameOrigin('http://localhost:5173', 'localhost:5173')).toBe(true);
  });

  it.each([
    ['another site', 'https://evil.example.test', 'localhost:5173'],
    ['another port', 'http://localhost:4173', 'localhost:5173'],
    ['no Origin header', undefined, 'localhost:5173'],
    ['no Host header', 'http://localhost:5173', undefined],
    ['an opaque origin', 'null', 'localhost:5173'],
  ])('refuses %s', (_case, origin, host) => {
    expect(isSameOrigin(origin, host)).toBe(false);
  });
});
