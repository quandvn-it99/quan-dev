import { describe, expect, it } from 'vitest';
import { parseLearnUrl } from './parseLearnUrl';

describe('parseLearnUrl', () => {
  it('accepts an absolute https URL', () => {
    expect(parseLearnUrl('https://learn.example.com')).toBe('https://learn.example.com/');
  });

  it('accepts an http URL for local development', () => {
    expect(parseLearnUrl('http://localhost:5174')).toBe('http://localhost:5174/');
  });

  it.each([undefined, '', '   '])('explains how to set the variable when it is %j', (value) => {
    expect(() => parseLearnUrl(value)).toThrow(/VITE_LEARN_URL is not set/);
  });

  it('rejects a value that is not an absolute URL', () => {
    expect(() => parseLearnUrl('learn.example.com')).toThrow(/absolute URL/);
  });

  it('rejects protocols other than http and https', () => {
    expect(() => parseLearnUrl('javascript:alert(1)')).toThrow(/http or https/);
  });
});
