// Dev-server-only endpoint for the image tool (build/og-image/): saves the drawn images into public/, so redrawing
// them is one click instead of downloading and copying 4 files. Not present in `vite build` / `vite preview`.
import { writeFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import {
  IMAGE_TOOL_SAVE_PATH,
  isImageToolFile,
  type ImageToolFile,
} from './og-image/imageFiles.ts';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const LOOPBACK_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]']);
const LOOPBACK_ADDRESSES = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

/** First bytes of each format: JPEG FF D8 FF, PNG 89 50 4E 47. */
const SIGNATURES = {
  jpg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47],
} as const;

/**
 * True only for a connection from this machine that addressed the server as localhost. With `vite --host` other
 * devices on the network can reach the dev server and set any Origin/Host they like (e.g. with curl), and a DNS
 * rebinding page (evil.com resolving to 127.0.0.1) sends matching Origin and Host. This middleware runs before
 * Vite's own host check (server.allowedHosts), so it checks the socket address and the host name itself, like
 * limiting an ASP.NET endpoint to loopback in addition to the anti-forgery token.
 */
export function isLocalRequest(request: Pick<IncomingMessage, 'headers' | 'socket'>): boolean {
  const host = request.headers.host;
  if (host === undefined || !LOOPBACK_ADDRESSES.has(request.socket.remoteAddress ?? '')) {
    return false;
  }
  try {
    return LOOPBACK_HOSTNAMES.has(new URL(`http://${host}`).hostname);
  } catch {
    return false;
  }
}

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

/** True when the bytes start like the format the file name promises, so nothing else can land in public/. */
export function hasImageSignature(fileName: ImageToolFile, bytes: Uint8Array): boolean {
  const signature = fileName.endsWith('.jpg') ? SIGNATURES.jpg : SIGNATURES.png;
  return signature.every((byte, index) => bytes[index] === byte);
}

function reply(response: ServerResponse, statusCode: number, message: string): void {
  response.statusCode = statusCode;
  response.end(message);
}

export function handleSave(
  request: IncomingMessage,
  response: ServerResponse,
  publicDir: string,
): void {
  if (!isLocalRequest(request) || !isSameOrigin(request.headers.origin, request.headers.host)) {
    reply(
      response,
      403,
      'Only the image tool page of this dev server, opened as localhost, may save files',
    );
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
      // Stop reading an oversized body, but only close the connection once the 413 has been sent;
      // destroying it right away can drop the response and the page would only see "Failed to fetch".
      isRejected = true;
      response.once('finish', () => {
        request.destroy();
      });
      reply(response, 413, `Image must be at most ${String(MAX_IMAGE_BYTES)} bytes`);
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
    const body = Buffer.concat(chunks);
    if (!hasImageSignature(fileName, body)) {
      reply(
        response,
        415,
        `${fileName} does not start like a ${fileName.endsWith('.jpg') ? 'JPEG' : 'PNG'} file`,
      );
      return;
    }
    const target = join(publicDir, fileName);
    writeFile(target, body).then(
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
