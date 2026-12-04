import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('skips falsy values', () => {
    expect(cn('px-4', false, undefined, null, '')).toBe('px-4');
  });

  it('keeps the last class when two classes conflict', () => {
    expect(cn('px-4 py-2', 'px-6')).toBe('py-2 px-6');
  });

  it('resolves conflicts between custom color tokens', () => {
    expect(cn('text-muted', 'text-accent-teal')).toBe('text-accent-teal');
  });

  it('keeps a font size and a color token together', () => {
    expect(cn('text-sm text-muted')).toBe('text-sm text-muted');
  });
});
