import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createConnection, type Socket } from 'node:net';
import type { OpenFigure } from './container';
import { checkImage, maxImage, sourceDigest } from './session';

// Local Windows IPC. A document cannot specify a pipe, a file path or a command.
// The user supplies a new random key out of band on each connection.
export function sessionKey(input: string) {
  const value = input.trim();
  if (!/^[a-fA-F0-9]{32}$/.test(value)) throw new Error('Invalid session code.');
  return Buffer.from(value, 'hex');
}

export function pipeName(key: Buffer) {
  return '\\\\.\\pipe\\figureview-' + createHash('sha256').update(key).digest('hex').slice(0, 32);
}

export function requestPage(key: Buffer, file?: OpenFigure, index = 0) {
  const request = Buffer.alloc(89);
  request.write('FVM1', 0, 'ascii');
  if (file) {
    const id = file.pages[index]?.officeId;
    if (file.format === 'drawio' || !id || !/^\d{1,10}$/.test(id) || Number(id) > 0x7fffffff ||
        (file.format === 'pptx' && Number(id) < 256)) {
      throw new Error('Missing Office page ID.');
    }
    request[4] = file.format === 'pptx' ? 1 : 2;
    request.writeUInt32LE(Number(id), 5);
    const digest = Buffer.from(sourceDigest(file), 'hex');
    createHmac('sha256', key).update(digest).digest().copy(request, 9);
  }
  randomBytes(16).copy(request, 41);
  createHmac('sha256', key).update(request.subarray(0, 57)).digest().copy(request, 57);
  return request;
}

// Read one length-bounded reply. Authenticate it against this request before decoding.
export class Reply {
  private readonly header = Buffer.alloc(36);
  private body?: Buffer;
  private offset = 0;

  constructor(private readonly key: Buffer, private readonly request: Buffer) {}

  push(chunk: Buffer): Buffer | undefined {
    if (!this.body) {
      const count = chunk.copy(this.header, this.offset);
      this.offset += count;
      if (this.offset < this.header.length) return;
      chunk = chunk.subarray(count);
      const size = this.header.readUInt32LE();
      if (size > maxImage || (this.request[4] === 0 && size > 0)) throw new Error('Invalid frame length.');
      this.body = Buffer.alloc(size);
      this.offset = 0;
    }
    if (chunk.length > this.body.length - this.offset) throw new Error('Unexpected data.');
    this.offset += chunk.copy(this.body, this.offset);
    if (this.offset < this.body.length) return;
    const mac = createHmac('sha256', this.key).update(this.request).update(this.body).digest();
    if (!timingSafeEqual(mac, this.header.subarray(4))) throw new Error('Unexpected reply.');
    if (this.request[4] !== 0) checkImage(this.body);
    return this.body;
  }
}

export class OfficeMemory {
  private readonly key: Buffer;
  private readonly sockets = new Set<Socket>();
  private closed = false;

  constructor(code: string) { this.key = sessionKey(code); }

  async get(file?: OpenFigure, index = 0) {
    if (process.platform !== 'win32' || this.closed) throw new Error('No connection.');
    const request = requestPage(this.key, file, index);
    const reply = new Reply(this.key, request);
    return new Promise<Buffer>((resolve, reject) => {
      const socket = createConnection({ path: pipeName(this.key) });
      this.sockets.add(socket);
      const timeout = window.setTimeout(() => socket.destroy(), file ? 15000 : 3000);
      let complete = false;
      socket.once('close', () => {
        window.clearTimeout(timeout);
        this.sockets.delete(socket);
        if (!complete) reject(new Error('Session stopped.'));
      });
      socket.once('error', () => socket.destroy());
      socket.once('connect', () => socket.write(request));
      socket.on('data', (chunk: Buffer) => {
        try {
          const image = reply.push(chunk);
          if (image && !this.closed) {
            complete = true;
            resolve(image);
            socket.destroy();
          }
        } catch {
          socket.destroy();
        }
      });
    });
  }

  dispose() {
    this.closed = true;
    this.key.fill(0);
    for (const socket of this.sockets) socket.destroy();
    this.sockets.clear();
  }
}
