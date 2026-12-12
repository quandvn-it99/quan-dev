import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge, validators } from 'tailwind-merge';

/**
 * tailwind-merge only knows Tailwind's own utilities. The custom ones of packages/ui/layout.css must be listed here,
 * or they are mis-sorted: an unknown text-* is taken for a COLOR, so cn('text-body-sm text-muted') would drop the
 * font size. Keep this list in step with the --text-* tokens and *-scaled-* utilities of layout.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['display', 'section-title', 'body-sm', 'banner'] }],
      p: [{ 'p-scaled': [validators.isNumber] }],
      px: [{ 'px-scaled': [validators.isNumber] }],
      py: [{ 'py-scaled': [validators.isNumber] }],
      gap: [{ 'gap-scaled': [validators.isNumber] }],
      h: [{ 'h-scaled': [validators.isNumber] }],
      top: [{ 'top-scaled': [validators.isNumber] }],
      size: [{ 'size-scaled': [validators.isNumber] }],
    },
  },
});

/**
 * Joins class names (skipping falsy values) and resolves Tailwind conflicts:
 * when two classes set the same property, the last one wins.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
