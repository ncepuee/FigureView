import { it, expect, vi } from 'vitest';
import { RenderSession } from '../src/session';
import { inspectFile } from '../src/container';
import { deck, graph } from './fixtures';

vi.mock('../src/windows', () => ({ exportPage: vi.fn() }));

it('shares a single export between panes and invalidates when file content changes', async () => {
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
it('skips Office for draw.io and built-in requests and stops when unloaded', async () => {
  const render = vi.fn(async()=>Buffer.alloc(4));
  const batch = new RenderSession(render);
  expect((await batch.draw(deck(),1,false)).kind).toBe('local');
  expect((await batch.draw(inspectFile('drawio',Buffer.from(graph)),0,true)).kind).toBe('local');
  expect(render).not.toHaveBeenCalled();
  batch.dispose();
  await expect(batch.draw(deck(),1,true)).rejects.toThrow('Session ended');
});
