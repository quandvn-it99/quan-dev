// Files the image tool (this folder) writes into apps/web/public/. Shared by the page (drawImages.ts) and the dev
// server endpoint that saves them (build/imageToolPlugin.ts), which refuses any other file name.

/** Social preview image: JPEG because it holds a photo (a PNG of it is ~900 KB; some apps skip large previews). */
export const OG_IMAGE_FILE = 'og-image.jpg';

/** App icons drawn from public/favicon.svg, with their size in px. */
export const ICON_FILES = {
  'apple-touch-icon.png': 180,
  'icon-192.png': 192,
  'icon-512.png': 512,
} as const;

export type IconFile = keyof typeof ICON_FILES;
export type ImageToolFile = typeof OG_IMAGE_FILE | IconFile;

export const IMAGE_TOOL_FILES: readonly ImageToolFile[] = [
  OG_IMAGE_FILE,
  ...(Object.keys(ICON_FILES) as IconFile[]),
];

/** POST <path>?file=<name> with the image bytes as body (only while `vite dev` runs). */
export const IMAGE_TOOL_SAVE_PATH = '/__image-tool/save';

export function isImageToolFile(name: string | null): name is ImageToolFile {
  return IMAGE_TOOL_FILES.some((file) => file === name);
}
