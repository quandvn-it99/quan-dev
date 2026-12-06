// Dev-server-only endpoint for the image tool (build/og-image/): saves the drawn images into public/, so redrawing
// them is one click instead of downloading and copying 4 files. Not present in `vite build` / `vite preview`.
import { writeFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { IMAGE_TOOL_SAVE_PATH, isImageToolFile } from './og-image/imageFiles.ts';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/**
 * True only for a request sent by a page of this dev server. Any other site open in the browser could POST here
 * (a Blob body without Content-Type needs no CORS preflight), like a form post without an anti-forgery token in
 * ASP.NET. Browsers always send Origin on a cross-origin POST and on fetch() POSTs from the same origin.
 */
export function isSameOrigin(origin: string | undefined, host: string | undefined): boolean {
  if (origin === undefined || host === undefined) {
    return false;
  }
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function reply(response: ServerResponse, statusCode: number, message: string): void {
  response.statusCode = statusCode;
  response.end(message);
}

function handleSave(request: IncomingMessage, response: ServerResponse, publicDir: string): void {
  if (!isSameOrigin(request.headers.origin, request.headers.host)) {
    reply(response, 403, 'Only the image tool page of this dev server may save files');
    return;
  }

  const fileName = new URL(request.url ?? '', 'http://localhost').searchParams.get('file');
  // Only the fixed file names: the query can never choose another path (no "../").
  if (request.method !== 'POST' || !isImageToolFile(fileName)) {
    reply(response, 400, 'Expected POST with ?file= one of the image tool files');
    return;
  }

  const chunks: Buffer[] = [];
  let size = 0;
  let isRejected = false;

  request.on('data', (chunk: Buffer) => {
    if (isRejected) {
      return;
    }
    size += chunk.length;
    if (size > MAX_IMAGE_BYTES) {
      // Stop reading at once instead of buffering the rest of an oversized body.
      isRejected = true;
      reply(response, 413, `Image must be at most ${String(MAX_IMAGE_BYTES)} bytes`);
      request.destroy();
      return;
    }
    chunks.push(chunk);
  });

  request.on('error', (error) => {
    if (!isRejected && !response.writableEnded) {
      isRejected = true;
      reply(response, 400, `Could not read the request: ${error.message}`);
    }
  });

  request.on('end', () => {
    if (isRejected) {
      return;
    }
    if (size === 0) {
      reply(response, 400, 'The image is empty');
      return;
    }
    const target = join(publicDir, fileName);
    writeFile(target, Buffer.concat(chunks)).then(
      () => {
        response.end(`Saved ${target} (${String(size)} bytes)`);
      },
      (error: unknown) => {
        reply(response, 500, error instanceof Error ? error.message : 'Could not save the file');
      },
    );
  });
}

export function imageToolPlugin(): Plugin {
  return {
    name: 'quandev-image-tool',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(IMAGE_TOOL_SAVE_PATH, (request, response) => {
        handleSave(request, response, server.config.publicDir);
      });
    },
  };
}
