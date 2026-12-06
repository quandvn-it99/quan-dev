import { describe, expect, it } from 'vitest';
import { IMAGE_TOOL_FILES, isImageToolFile } from './imageFiles';

describe('isImageToolFile', () => {
  it('accepts exactly the files the image tool draws', () => {
    expect(IMAGE_TOOL_FILES).toEqual([
      'og-image.jpg',
      'apple-touch-icon.png',
      'icon-192.png',
      'icon-512.png',
    ]);
    expect(IMAGE_TOOL_FILES.every((file) => isImageToolFile(file))).toBe(true);
  });

  // The dev server writes the request body to public/<file>, so nothing else may get through.
  it.each([
    null,
    '',
    'favicon.svg',
    'index.html',
    '../og-image.jpg',
    'images/avatar.webp',
    'OG-IMAGE.JPG',
  ])('refuses %j', (name) => {
    expect(isImageToolFile(name)).toBe(false);
  });
});
