import { describe, expect, it } from 'vitest';
import { cn } from './cn';

// Same cases as apps/web/src/lib/cn.test.ts, with the color tokens of apps/learn.
describe('cn', () => {
  it('skips falsy values', () => {
    expect(cn('px-4', false, undefined, null, '')).toBe('px-4');
  });

  it('keeps the last class when two classes conflict', () => {
    expect(cn('px-4 py-2', 'px-6')).toBe('py-2 px-6');
  });

  it('resolves conflicts between custom color tokens', () => {
    expect(cn('text-muted', 'text-foreground')).toBe('text-foreground');
  });

  it('keeps a font size and a color token together', () => {
    expect(cn('text-sm text-muted')).toBe('text-sm text-muted');
  });

  // Font-size tokens of packages/ui/layout.css: without them tailwind-merge takes text-body-sm for a color and
  // drops it next to text-muted.
  it.each(['text-display', 'text-section-title', 'text-body-sm', 'text-banner'])(
    'keeps the layout font size %s next to a color token',
    (fontSizeClass) => {
      expect(cn(fontSizeClass, 'text-muted')).toBe(`${fontSizeClass} text-muted`);
    },
  );

  it('resolves a layout font size against another font size', () => {
    expect(cn('text-body-sm', 'text-lg')).toBe('text-lg');
  });

  it.each([
    ['p-scaled-6 sm:p-scaled-7', 'p-4', 'sm:p-scaled-7 p-4'],
    ['px-scaled-7', 'px-4', 'px-4'],
    ['py-scaled-5.5', 'py-2', 'py-2'],
    ['gap-scaled-5', 'gap-3', 'gap-3'],
    ['h-scaled-55', 'h-4', 'h-4'],
    ['top-scaled-7', 'top-2', 'top-2'],
    ['size-scaled-12', 'size-4', 'size-4'],
  ])('treats %s like the Tailwind utility it scales', (scaledClasses, plainClass, expected) => {
    expect(cn(scaledClasses, plainClass)).toBe(expected);
  });
});
