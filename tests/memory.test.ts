import { createHash, createHmac } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { createConnection, type Socket } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inspectFile } from '../src/container';
import { OfficeMemory, pipeName, Reply, requestPage, sessionKey } from '../src/memory';
import { maxImage, sourceDigest } from '../src/session';
import { graph, zip } from './fixtures';

vi.mock('node:net', () => {
  const createConnection = vi.fn();
  return { createConnection, default: { createConnection } };
});

const code = '00112233445566778899aabbccddeeff';
const key = Buffer.from(code, 'hex');
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

// Neither the slide's position nor its relationship ID is the persistent slide ID.
function slides() {
  return inspectFile('pptx', zip({
    'ppt/presentation.xml': '<p:presentation xmlns:p="urn:p" xmlns:r="urn:r"><p:sldIdLst>' +
      '<p:sldId id="70000" r:id="r2"/><p:sldId id="256" r:id="r1"/></p:sldIdLst></p:presentation>',
    'ppt/_rels/presentation.xml.rels': '<Relationships><Relationship Id="r1" Target="slides/a.xml"/>' +
      '<Relationship Id="r2" Target="slides/b.xml"/></Relationships>',
    'ppt/slides/a.xml': '<sld/>', 'ppt/slides/b.xml': '<sld/>'
  }));
}

function response(request: Buffer, data: Buffer) {
  const header = Buffer.alloc(36);
  header.writeUInt32LE(data.length);
  createHmac('sha256', key).update(request).update(data).digest().copy(header, 4);
  return Buffer.concat([header, data]);
}

describe('Office memory requests', () => {
  it('validates the 128-bit session code and derives a local pipe without exposing the key', () => {
    expect(sessionKey('  ' + code.toUpperCase() + '\n')).toEqual(key);
    for (const invalid of ['', code.slice(1), code + '0', code.replace('0', 'x')]) {
      expect(() => sessionKey(invalid)).toThrow();
    }
    const suffix = createHash('sha256').update(key).digest('hex').slice(0, 32);
    expect(pipeName(key)).toBe('\\\\.\\pipe\\figureview-' + suffix);
  });

  it('authenticates the source digest, stable PowerPoint slide ID and fresh request nonce', () => {
    const file = slides();
    const digest = createHash('sha256').update(file.data).digest();
    expect(sourceDigest(file)).toBe(digest.toString('hex'));
    const first = requestPage(key, file, 0);
    expect(first.length).toBe(89);
    expect(first.subarray(0, 5)).toEqual(Buffer.from('FVM1\x01'));
    expect(first.readUInt32LE(5)).toBe(70000);
    expect(requestPage(key, file, 1).readUInt32LE(5)).toBe(256);
    expect(first.subarray(9, 41)).toEqual(createHmac('sha256', key).update(digest).digest());
    expect(first.subarray(41, 57)).not.toEqual(requestPage(key, file, 0).subarray(41, 57));
    expect(first.subarray(57)).toEqual(createHmac('sha256', key).update(first.subarray(0, 57)).digest());
  });

  it('keeps Visio page ID zero distinct from a ping', () => {
    const file = inspectFile('vsdx', zip({
      'visio/pages/pages.xml': '<Pages xmlns:r="urn:r"><Page ID="0"><Rel r:id="r1"/></Page></Pages>',
      'visio/pages/_rels/pages.xml.rels': '<Relationships><Relationship Id="r1" Target="p.xml"/></Relationships>',
      'visio/pages/p.xml': '<PageContents/>'
    }));
    const request = requestPage(key, file);
    expect(request[4]).toBe(2);
    expect(request.readUInt32LE(5)).toBe(0);
    file.pages[0]!.officeId = '2147483648';
    expect(() => requestPage(key, file)).toThrow();
  });

  it('refuses missing pages, malformed identifiers and non-Office sources', () => {
    const file = slides();
    expect(() => requestPage(key, file, 2)).toThrow();
    for (const id of [undefined, '', '../file', '-1', '+1', '1e3', '0', '255', '2147483648', '4294967296']) {
      file.pages[0]!.officeId = id;
      expect(() => requestPage(key, file)).toThrow();
    }
    const diagram = inspectFile('drawio', Buffer.from(graph));
    diagram.pages[0]!.officeId = '256';
    expect(() => requestPage(key, diagram)).toThrow();
  });
});

describe('Office memory responses', () => {
  it('allows only an authenticated empty response to a ping', () => {
    const ping = requestPage(key);
    expect(ping.subarray(4, 41)).toEqual(Buffer.alloc(37));
    expect(new Reply(key, ping).push(response(ping, Buffer.alloc(0)))).toEqual(Buffer.alloc(0));
    expect(() => new Reply(key, ping).push(Buffer.alloc(36))).toThrow();
    expect(() => new Reply(key, ping).push(response(ping, png))).toThrow();
  });

  it('accepts a full frame and every split within its header and image', () => {
    const request = requestPage(key, slides());
    const frame = response(request, png);
    expect(new Reply(key, request).push(frame)).toEqual(png);
    for (let i = 1; i < frame.length; i++) {
      const reply = new Reply(key, request);
      expect(reply.push(frame.subarray(0, i))).toBeUndefined();
      expect(reply.push(frame.subarray(i))).toEqual(png);
    }
  });

  it('rejects excessive advertised sizes immediately, trailing data and malformed images', () => {
    const request = requestPage(key, slides());
    const oversized = Buffer.alloc(36);
    oversized.writeUInt32LE(maxImage + 1);
    expect(() => new Reply(key, request).push(oversized)).toThrow(/length/);
    const extra = Buffer.concat([response(request, png), Buffer.alloc(1)]);
    expect(() => new Reply(key, request).push(extra)).toThrow();
    expect(() => new Reply(key, request).push(response(request, Buffer.alloc(33)))).toThrow();
  });

  it('binds each response to the exact request and verifies the entire payload', () => {
    const file = slides();
    const request = requestPage(key, file);
    const frame = response(request, png);
    expect(() => new Reply(key, requestPage(key, file)).push(frame)).toThrow(/reply/);
    for (const i of [4, frame.length - 1]) {
      const altered = Buffer.from(frame);
      altered[i] = altered[i]! ^ 1;
      expect(() => new Reply(key, request).push(altered)).toThrow(/reply/);
    }
  });
});

class FakePipe extends EventEmitter {
  write = vi.fn((_request: Buffer) => true);
  destroy = vi.fn(() => this.emit('close'));
}

describe('memory connection lifecycle', () => {
  function windowsPipe() {
    vi.stubGlobal('process', Object.create(process, { platform: { value: 'win32' } }));
    const pipe = new FakePipe();
    vi.mocked(createConnection).mockReturnValueOnce(pipe as unknown as Socket);
    return pipe;
  }

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it.each(['linux', 'darwin'])('does not try to open a Windows pipe on %s', async platform => {
    vi.stubGlobal('process', Object.create(process, { platform: { value: platform } }));
    const client = new OfficeMemory(code);
    await expect(client.get()).rejects.toThrow();
    expect(createConnection).not.toHaveBeenCalled();
    client.dispose();
  });

  it('fails closed on connection errors and incomplete replies', async () => {
    const client = new OfficeMemory(code);
    const unavailable = windowsPipe();
    const first = expect(client.get()).rejects.toThrow();
    unavailable.emit('error', new Error('Disconnected'));
    await first;
    expect(unavailable.destroy).toHaveBeenCalledOnce();
    const partial = windowsPipe();
    const second = expect(client.get(slides())).rejects.toThrow();
    partial.emit('connect');
    partial.emit('data', response(partial.write.mock.calls[0]![0], png).subarray(0, -1));
    partial.emit('close');
    await second;
    client.dispose();
  });

  it('sends only once on connection, resolves the image and closes the pipe', async () => {
    const pipe = windowsPipe();
    const client = new OfficeMemory(code);
    const result = client.get(slides());
    expect(createConnection).toHaveBeenCalledWith({ path: pipeName(key) });
    expect(pipe.write).not.toHaveBeenCalled();
    pipe.emit('connect');
    pipe.emit('connect');
    expect(pipe.write).toHaveBeenCalledTimes(1);
    pipe.emit('data', response(pipe.write.mock.calls[0]![0], png));
    await expect(result).resolves.toEqual(png);
    client.dispose();
    expect(pipe.destroy).toHaveBeenCalledTimes(1);
  });

  it('times out an unresponsive ping and closes outstanding reads on disposal', async () => {
    vi.useFakeTimers();
    const pingPipe = windowsPipe();
    const client = new OfficeMemory(code);
    const ping = expect(client.get()).rejects.toThrow();
    vi.advanceTimersByTime(3000);
    await ping;
    expect(pingPipe.destroy).toHaveBeenCalledOnce();
    const pagePipe = windowsPipe();
    const page = expect(client.get(slides())).rejects.toThrow();
    client.dispose();
    await page;
    expect(pagePipe.destroy).toHaveBeenCalledOnce();
    await expect(client.get()).rejects.toThrow();
    expect(createConnection).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });
});
