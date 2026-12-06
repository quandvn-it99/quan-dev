import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { createServer, request as httpRequest, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  handleSave,
  hasImageSignature,
  isLocalRequest,
  isSameOrigin,
  MAX_IMAGE_BYTES,
} from './imageToolPlugin.ts';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

function localRequest(host: string | undefined, remoteAddress: string | undefined) {
  return { headers: { host }, socket: { remoteAddress } } as unknown as IncomingMessage;
}

describe('isLocalRequest', () => {
  it.each([
    ['localhost:5173', '127.0.0.1'],
    ['127.0.0.1:5173', '::ffff:127.0.0.1'],
    ['[::1]:5173', '::1'],
  ])('accepts host %s from %s', (host, remoteAddress) => {
    expect(isLocalRequest(localRequest(host, remoteAddress))).toBe(true);
  });

  it.each([
    ['DNS rebinding (evil.com resolving to this machine)', 'evil.com:5173', '127.0.0.1'],
    ['another device on the network (vite --host)', 'localhost:5173', '192.168.1.5'],
    ['the LAN address as host', '192.168.1.10:5173', '192.168.1.5'],
    ['no Host header', undefined, '127.0.0.1'],
    ['an unknown socket address', 'localhost:5173', undefined],
  ])('refuses %s', (_case, host, remoteAddress) => {
    expect(isLocalRequest(localRequest(host, remoteAddress))).toBe(false);
  });
});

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

describe('hasImageSignature', () => {
  it('checks the first bytes against the file type', () => {
    expect(hasImageSignature('og-image.jpg', JPEG)).toBe(true);
    expect(hasImageSignature('icon-192.png', PNG)).toBe(true);
    expect(hasImageSignature('og-image.jpg', PNG)).toBe(false);
    expect(hasImageSignature('icon-192.png', Buffer.from('<html>'))).toBe(false);
    expect(hasImageSignature('icon-192.png', new Uint8Array())).toBe(false);
  });
});

describe('handleSave', () => {
  let server: Server;
  let port: number;
  let publicDir: string;

  beforeAll(async () => {
    server = createServer((request, response) => {
      handleSave(request, response, publicDir);
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    port = (server.address() as AddressInfo).port;
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(async () => {
    publicDir = await mkdtemp(join(tmpdir(), 'image-tool-'));
    return async () => {
      await rm(publicDir, { recursive: true, force: true });
    };
  });

  function post(
    file: string,
    body: Buffer,
    headers: Record<string, string> = {},
  ): Promise<{ status: number | undefined; text: string }> {
    return new Promise((resolve, reject) => {
      const request = httpRequest(
        {
          host: '127.0.0.1',
          port,
          method: 'POST',
          path: `/__image-tool/save?file=${encodeURIComponent(file)}`,
          headers: { origin: `http://127.0.0.1:${String(port)}`, ...headers },
        },
        (response) => {
          let text = '';
          response.setEncoding('utf8');
          response.on('data', (chunk: string) => (text += chunk));
          response.on('end', () => {
            resolve({ status: response.statusCode, text });
          });
        },
      );
      // The server may close the connection while a large body is still being sent (after its 413).
      request.on('error', reject);
      request.end(body);
    });
  }

  it('saves a PNG with the right signature into public/', async () => {
    const result = await post('icon-192.png', PNG);

    expect(result.status).toBe(200);
    expect(await readFile(join(publicDir, 'icon-192.png'))).toEqual(PNG);
  });

  it('refuses a request whose Host and Origin point to another site (DNS rebinding)', async () => {
    const result = await post('icon-192.png', PNG, {
      host: 'evil.com:5173',
      origin: 'http://evil.com:5173',
    });

    expect(result.status).toBe(403);
    expect(await readdir(publicDir)).toEqual([]);
  });

  it('refuses an empty body with 400', async () => {
    const result = await post('icon-192.png', Buffer.alloc(0));

    expect(result).toEqual({ status: 400, text: 'The image is empty' });
    expect(await readdir(publicDir)).toEqual([]);
  });

  it('refuses a body over the size limit with 413', async () => {
    const tooLarge = Buffer.concat([JPEG, Buffer.alloc(MAX_IMAGE_BYTES)]);

    const result = await post('og-image.jpg', tooLarge);

    expect(result.status).toBe(413);
    expect(await readdir(publicDir)).toEqual([]);
  });

  it('refuses bytes that are not the promised format with 415', async () => {
    const result = await post('og-image.jpg', PNG);

    expect(result.status).toBe(415);
    expect(await readdir(publicDir)).toEqual([]);
  });
});
