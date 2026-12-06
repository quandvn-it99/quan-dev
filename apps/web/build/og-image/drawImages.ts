// Draws the images in apps/web/public/ that cannot be SVG: the social preview image (og-image.jpg) and the
// app icons (apple-touch-icon.png, icon-192.png, icon-512.png). How to run it: README.md in this folder.
// Not part of the site bundle: only build/og-image/index.html (opened with `vite dev`) loads this file.
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource-variable/jetbrains-mono';
import profileEn from '../../src/content/data/profile.en.json';
import type { ProfileResponse } from '../../src/content/profileTypes';
import {
  ICON_FILES,
  IMAGE_TOOL_FILES,
  IMAGE_TOOL_SAVE_PATH,
  OG_IMAGE_FILE,
  type IconFile,
  type ImageToolFile,
} from './imageFiles';
import { getImageToolElements, mountImageTool } from './imageToolPage';

const PROFILE: ProfileResponse = profileEn;

// Same values as the design tokens in src/styles/index.css (a PNG cannot read CSS variables).
const COLOR = {
  background: '#0b0f14',
  foreground: '#e6e8eb',
  muted: '#a9b1ba',
  accentTeal: '#5eead4',
  accentViolet: '#a5b4fc',
  glowTeal: '#0e7c6f',
  glowViolet: '#4c3f9e',
} as const;

const SANS = '"Be Vietnam Pro"';
const MONO = '"JetBrains Mono Variable"';

/** Canvas font shorthand, e.g. font(700, 66, SANS) → '700 66px "Be Vietnam Pro"'. */
function font(weight: number, size: number, family: string): string {
  return `${String(weight)} ${String(size)}px ${family}`;
}

// Same size as OG_IMAGE_WIDTH/HEIGHT in build/seoDocuments.ts (og:image:width/height).
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const OG_JPEG_QUALITY = 0.88;

function getContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (context === null) {
    throw new Error('Canvas 2D is not available');
  }
  return context;
}

// Waits for the load event: image.decode() never settled for a cached image in Claude's browser pane.
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      resolve(image);
    };
    image.onerror = () => {
      reject(new Error(`Could not load image ${src}`));
    };
    image.src = src;
  });
}

/** Largest font size (down to `minSize`) at which `text` fits in `maxWidth`. */
function setFittingFont(
  context: CanvasRenderingContext2D,
  text: string,
  weight: number,
  family: string,
  sizes: { start: number; min: number },
  maxWidth: number,
): number {
  let size = sizes.start;
  context.font = font(weight, size, family);
  while (size > sizes.min && context.measureText(text).width > maxWidth) {
    size -= 1;
    context.font = font(weight, size, family);
  }
  return size;
}

function drawGlow(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `${color}99`);
  gradient.addColorStop(1, `${color}00`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, OG_WIDTH, OG_HEIGHT);
}

function drawDotGrid(context: CanvasRenderingContext2D) {
  // Like the bg-dot-grid utility of the page: 1px dots every 28px, foreground at 7%.
  context.fillStyle = `${COLOR.foreground}12`;
  for (let x = 14; x < OG_WIDTH; x += 28) {
    for (let y = 14; y < OG_HEIGHT; y += 28) {
      context.fillRect(x, y, 1.5, 1.5);
    }
  }
}

/** Draws text pieces one after another on the same line; returns the x where the line ends. */
function drawRun(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  pieces: [string, string | CanvasGradient][],
) {
  let cursor = x;
  for (const [text, color] of pieces) {
    context.fillStyle = color;
    context.fillText(text, cursor, y);
    cursor += context.measureText(text).width;
  }
  return cursor;
}

async function drawOgImage(canvas: HTMLCanvasElement, siteUrl: string): Promise<void> {
  const { hero, techStack } = PROFILE;
  canvas.width = OG_WIDTH;
  canvas.height = OG_HEIGHT;
  const context = getContext(canvas);
  context.textBaseline = 'alphabetic';

  context.fillStyle = COLOR.background;
  context.fillRect(0, 0, OG_WIDTH, OG_HEIGHT);
  drawGlow(context, 160, 60, 560, COLOR.glowTeal);
  drawGlow(context, 1100, 600, 560, COLOR.glowViolet);
  drawDotGrid(context);

  const left = 80;
  const textWidth = 640;

  // Logo, same as the header: <nhatquan.dev />
  context.font = font(500, 32, MONO);
  drawRun(context, left, 118, [
    ['<', COLOR.muted],
    ['nhatquan', COLOR.foreground],
    ['.dev', COLOR.accentTeal],
    [' />', COLOR.muted],
  ]);

  // Full name; the display name part gets the gradient of the hero heading.
  setFittingFont(context, hero.fullName, 700, SANS, { start: 66, min: 40 }, textWidth);
  const nameY = 268;
  const prefix = hero.fullName.endsWith(hero.displayName)
    ? hero.fullName.slice(0, -hero.displayName.length)
    : '';
  const highlighted = prefix === '' ? hero.fullName : hero.displayName;
  const prefixWidth = context.measureText(prefix).width;
  const highlightWidth = context.measureText(highlighted).width;
  const nameGradient = context.createLinearGradient(
    left + prefixWidth,
    0,
    left + prefixWidth + highlightWidth,
    0,
  );
  nameGradient.addColorStop(0, COLOR.accentTeal);
  nameGradient.addColorStop(1, COLOR.accentViolet);
  drawRun(context, left, nameY, [
    [prefix, COLOR.foreground],
    [highlighted, nameGradient],
  ]);

  setFittingFont(context, hero.headline, 600, SANS, { start: 34, min: 24 }, textWidth);
  context.fillStyle = COLOR.foreground;
  context.fillText(hero.headline, left, nameY + 70);

  const techLine = techStack.slice(0, 5).join('  ·  ');
  setFittingFont(context, techLine, 500, MONO, { start: 24, min: 16 }, textWidth);
  context.fillStyle = COLOR.muted;
  context.fillText(techLine, left, nameY + 134);

  // Site address at the bottom, with a teal bar like the section eyebrows.
  context.fillStyle = COLOR.accentTeal;
  context.fillRect(left, 528, 40, 3);
  context.font = font(500, 26, MONO);
  context.fillStyle = COLOR.foreground;
  context.fillText(new URL(siteUrl).host, left + 56, 540);

  // Round avatar with a teal → violet ring (the ring of the hero, without the rotation).
  const centerX = 950;
  const centerY = 315;
  const radius = 178;
  const ring = context.createLinearGradient(
    centerX - radius,
    centerY - radius,
    centerX + radius,
    centerY + radius,
  );
  ring.addColorStop(0, COLOR.accentTeal);
  ring.addColorStop(1, COLOR.accentViolet);
  context.beginPath();
  context.arc(centerX, centerY, radius + 10, 0, Math.PI * 2);
  context.fillStyle = ring;
  context.fill();
  context.beginPath();
  context.arc(centerX, centerY, radius + 4, 0, Math.PI * 2);
  context.fillStyle = COLOR.background;
  context.fill();

  if (hero.avatarUrl !== null) {
    const avatar = await loadImage(hero.avatarUrl);
    // object-fit: cover into the circle.
    const scale = Math.max((radius * 2) / avatar.naturalWidth, (radius * 2) / avatar.naturalHeight);
    const width = avatar.naturalWidth * scale;
    const height = avatar.naturalHeight * scale;
    context.save();
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.clip();
    context.drawImage(avatar, centerX - width / 2, centerY - height / 2, width, height);
    context.restore();
  }
}

/** The favicon at `size` px on a solid background (iOS fills transparent corners with black). */
async function drawIcon(canvas: HTMLCanvasElement, size: number): Promise<void> {
  const response = await fetch('/favicon.svg');
  if (!response.ok) {
    throw new Error(
      `Could not fetch /favicon.svg (${String(response.status)} ${response.statusText})`,
    );
  }
  const svg = await response.text();
  // Explicit width/height so the browser rasterizes the vector at the target size.
  const sized = svg.replace('<svg ', `<svg width="${String(size)}" height="${String(size)}" `);
  const url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
  try {
    const image = await loadImage(url);
    canvas.width = size;
    canvas.height = size;
    const context = getContext(canvas);
    context.fillStyle = COLOR.background;
    context.fillRect(0, 0, size, size);
    context.drawImage(image, 0, 0, size, size);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function waitForFonts(): Promise<void> {
  // Load every font + subset the canvas uses (fontsource splits Vietnamese and Latin into separate files).
  const { hero, techStack } = PROFILE;
  const sample = `${hero.fullName} ${hero.headline} ${techStack.join(' ')} <nhatquan.dev /> 0123456789`;
  await Promise.all([
    document.fonts.load(font(700, 66, SANS), sample),
    document.fonts.load(font(600, 34, SANS), sample),
    document.fonts.load(font(500, 32, MONO), sample),
  ]);
}

function getCanvas(fileName: ImageToolFile): HTMLCanvasElement {
  const canvas = document.querySelector<HTMLCanvasElement>(`canvas[data-file="${fileName}"]`);
  if (canvas === null) {
    throw new Error(`No canvas for ${fileName} in index.html`);
  }
  return canvas;
}

function toBlob(fileName: ImageToolFile): Promise<Blob> {
  const isJpeg = fileName.endsWith('.jpg');
  return new Promise((resolve, reject) => {
    getCanvas(fileName).toBlob(
      (blob) => {
        if (blob === null) {
          reject(new Error(`Could not encode ${fileName}`));
        } else {
          resolve(blob);
        }
      },
      isJpeg ? 'image/jpeg' : 'image/png',
      isJpeg ? OG_JPEG_QUALITY : undefined,
    );
  });
}

async function drawAll(siteUrl: string): Promise<void> {
  await waitForFonts();
  await drawOgImage(getCanvas(OG_IMAGE_FILE), siteUrl);
  for (const [fileName, size] of Object.entries(ICON_FILES)) {
    await drawIcon(getCanvas(fileName as IconFile), size);
  }
  for (const fileName of IMAGE_TOOL_FILES) {
    const blob = await toBlob(fileName);
    const link = document.querySelector<HTMLAnchorElement>(`a[data-file="${fileName}"]`);
    if (link !== null) {
      URL.revokeObjectURL(link.href);
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.textContent = `Download ${fileName} (${String(Math.round(blob.size / 1024))} KB)`;
    }
  }
}

/** Sends every image to the dev server (build/imageToolPlugin.ts), which writes them into apps/web/public/. */
async function uploadImages(): Promise<string[]> {
  const results: string[] = [];
  for (const fileName of IMAGE_TOOL_FILES) {
    const response = await fetch(`${IMAGE_TOOL_SAVE_PATH}?file=${encodeURIComponent(fileName)}`, {
      method: 'POST',
      body: await toBlob(fileName),
    });
    const message = await response.text();
    if (!response.ok) {
      throw new Error(`${fileName}: ${message}`);
    }
    results.push(message);
  }
  return results;
}

const elements = getImageToolElements(document);
elements.siteInput.value = import.meta.env.VITE_SITE_URL ?? '';
const tool = mountImageTool(elements, { draw: drawAll, upload: uploadImages });
void tool.render();
