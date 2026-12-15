import { it, expect, vi } from 'vitest';
import { RenderSession, checkImage, previewPath } from '../src/session';
import { inspectFile } from '../src/container';
import { deck, graph } from './fixtures';



it('shares a single read between panes and invalidates when file content changes', async () => {
  const render = vi.fn(async () => Buffer.from('pixels'));
  const batch = new RenderSession(render);
  const file = deck();
  const twin = inspectFile('pptx', Buffer.from(file.data));
  const results = await Promise.all([batch.draw(file,0,true),batch.draw(twin,0,true)]);
  expect(results[0]).toEqual({ kind: 'native', image: Buffer.from('pixels') });
  expect(render).toHaveBeenCalledTimes(1);
  await batch.draw(file,0,true);
  await batch.draw(deck('Edited'),0,true);
  expect(render).toHaveBeenCalledTimes(2);
});
it('clears snapshots when the final view closes, allowing a new session', async () => {
  const render = vi.fn(async () => Buffer.from('image'));
  const batch = new RenderSession(render);
  const file = deck();
  await batch.draw(file, 0, true);
  batch.clear();
  await batch.draw(file, 0, true);
  expect(render).toHaveBeenCalledTimes(2);
});
it('serializes requests and evicts the least recently used result by byte size', async () => {
  const calls: number[] = [];
  const batch = new RenderSession(async (_file, index) => {
    calls.push(index);
    await Promise.resolve();
    calls.push(index+10);
    return Buffer.alloc(4);
  },4);
  const file = deck();
  await Promise.all([batch.draw(file,0,true),batch.draw(file,1,true)]);
  await batch.draw(file,1,true);
  await batch.draw(file,0,true);
  expect(calls).toEqual([0,10,1,11,0,10]);
});
it('falls back on error and retries when the user reloads', async () => {
  const render = vi.fn(async()=>Buffer.from('OK')).mockRejectedValueOnce(new Error('No Office'));
  const batch = new RenderSession(render);
  const file = deck();
  const result = await batch.draw(file,0,true);
  expect(result.kind).toBe('fallback');
  expect(result.image.toString()).toContain('Second');
  expect((await batch.draw(file,0,true)).kind).toBe('native');
});
it('skips page images for draw.io and built-in requests and stops when unloaded', async () => {
  const render = vi.fn(async()=>Buffer.alloc(4));
  const batch = new RenderSession(render);
  expect((await batch.draw(deck(),1,false)).kind).toBe('local');
  expect((await batch.draw(inspectFile('drawio',Buffer.from(graph)),0,true)).kind).toBe('local');
  expect(render).not.toHaveBeenCalled();
  batch.dispose();
  await expect(batch.draw(deck(),1,true)).rejects.toThrow('Session ended');
});
it('matches exact content and presentation order, including edits', () => {
  const doc=deck();
  expect(previewPath(doc,0)).toMatch(/^FigureView Previews\/[a-f0-9]{64}\/p-1\.png$/);
  expect(previewPath(doc,1)).toMatch(/p-2\.png$/);
  expect(previewPath(doc,0)).not.toBe(previewPath(deck('Different'),0));
  expect(()=>previewPath(doc,4)).toThrow();
});
it('uses Visio page IDs and never interprets IDs as file paths',()=>{
  const doc=deck();
  doc.format='vsdx';
  doc.pages[0]!.officeId='009';
  expect(previewPath(doc,0)).toMatch(/\/v-9\.png$/);
  doc.pages[0]!.officeId='../../../bad';
  expect(previewPath(doc,0)).toMatch(/\/page-1\.png$/);
});
it('rejects invalid or oversize PNG headers',()=>{
  const png=Buffer.alloc(33);
  expect(()=>checkImage(png)).toThrow();
  Buffer.from('89504e470d0a1a0a0000000d49484452','hex').copy(png);
  png.writeUInt32BE(3200,16);
  png.writeUInt32BE(1800,20);
  checkImage(png);
  png.writeUInt32BE(20000,20);
  expect(()=>checkImage(png)).toThrow();
});
it('invalidates deleted or replaced vault images and retries on arrival',async()=>{
  const read=vi.fn(async()=>Buffer.from('old')).mockResolvedValueOnce(Buffer.from('first'));
  const session=new RenderSession(read);
  const file=deck();
  await session.draw(file,0,true);
  session.invalidate(previewPath(file,0));
  read.mockRejectedValueOnce(Error('Missing'));
  expect((await session.draw(file,0,true,false)).kind).toBe('local');
  expect((await session.draw(file,0,true)).kind).toBe('native');
  expect(read).toHaveBeenCalledTimes(3);
});
