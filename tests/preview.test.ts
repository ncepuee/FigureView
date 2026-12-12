import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { inspectFile, Parts, xml } from '../src/container';
import { localPreview } from '../src/vector';
import { deck, graph, zip } from './fixtures';

describe('Office documents', () => {
  it('uses presentation order, internal relationship targets and page size', () => {
    const file = deck('研究 &amp; 开发');
    expect(file.dimensions).toEqual([9144000, 6858000]);
    expect(file.pages.map(p => p.part)).toEqual(['ppt/slides/two.xml','ppt/slides/one.xml']);
    const first = localPreview(file, 0).toString();
    expect(first).toContain('<ellipse');
    expect(first).toContain('Second');
    expect(first).toContain('viewBox="0 0 960 720"');
    expect(localPreview(file, 1).toString()).toContain('研究 &amp; 开发');
  });
  it('fails on missing or mismatched references', () => {
    expect(() => deck('test', ['z'])).toThrow(/missing/);
    expect(() => deck('test', [])).toThrow(/page count/);
  });
  it('maps a foreground Visio page to its stable Office ID after a background page', () => {
    const data = zip({
      'visio/pages/pages.xml': '<Pages xmlns:r="urn:r"><Page ID="0" Background="1"><Rel r:id="r0"/></Page><Page ID="7" Name="端口"><Rel r:id="r7"/></Page></Pages>',
      'visio/pages/_rels/pages.xml.rels': '<Relationships><Relationship Id="r0" Target="bg.xml"/><Relationship Id="r7" Target="data.xml"/></Relationships>',
      'visio/pages/bg.xml': '<PageContents/>',
      'visio/pages/data.xml': '<PageContents><Shape><Cell N="Width" V="3"/><Cell N="Height" V="1"/><Text>Bus</Text></Shape>' +
        '<Shape><Cell N="BeginX" V="1"/><Cell N="EndX" V="4"/><Cell N="EndArrow" V="1"/></Shape></PageContents>'
    }, 0);
    const doc = inspectFile('vsdx', data);
    expect(doc.pages).toEqual([{label:'端口', ordinal:1, officeId:'7', part:'visio/pages/data.xml'}]);
    const svg = localPreview(doc, 0).toString();
    expect(svg).toContain('Bus');
    expect(svg).toContain('<polyline');
    expect(svg).toContain('width="288"');
  });
  it('excludes external references even if an archive contains a matching name', () => {
    const parts = new Parts(zip({ 'p/media.png':'text', 'p/_rels/a.xml.rels':
      '<Relationships><Relationship Id="1" Target="media.png" TargetMode="External"/><Relationship Id="2" Target="https://example.com"/></Relationships>' }));
    parts.beginPage();
    expect(parts.related('p/a.xml').size).toBe(0);
  });
  it.each([Buffer.alloc(2), Buffer.alloc(100), zip({x:'y'}).subarray(1)])('rejects damaged archives %#', value => {
    expect(() => new Parts(value)).toThrow();
  });
  it('rejects encrypted ZIP entries and excessive inflated sizes', () => {
    const data = zip({ a: 'a'.repeat(4096) });
    const central = data.indexOf(Buffer.from('504b0102','hex'));
    data.writeUInt16LE(1,central+8);
    expect(() => new Parts(data)).toThrow(/Unsupported/);
    data.writeUInt16LE(0,central+8);
    for (const declared of [1024, 25*1024*1024]) {
      data.writeUInt32LE(declared,central+24);
      const parts = new Parts(data);
      parts.beginPage();
      expect(() => parts.read('a')).toThrow();
    }
  });
});

describe('Local drawings', () => {
  it('renders equivalent plain and compressed graphs with a connector and safe labels', () => {
    const packed = deflateRawSync(encodeURIComponent(graph)).toString('base64');
    const document = inspectFile('drawio', Buffer.from(`<mxfile><diagram name="Plain">${graph}</diagram><diagram>${packed}</diagram></mxfile>`));
    expect(document.pages.map(p=>p.label)).toEqual(['Plain','2']);
    const svg = localPreview(document,0).toString();
    expect(localPreview(document,1).toString()).toEqual(svg);
    expect(svg).toContain('入口');
    expect(svg).toContain('marker-end');
    expect(svg).toContain('&lt;script&gt;');
    expect(svg).not.toMatch(/<script|example\.com/);
    expect(xml(svg).localName).toBe('svg');
  });
  it('supports a standalone graph and rejects a drawing containing no shapes', () => {
    expect(localPreview(inspectFile('drawio',Buffer.from(graph)),0).length).toBeGreaterThan(500);
    expect(() => localPreview(inspectFile('drawio',Buffer.from('<mxGraphModel/>')),0)).toThrow();
  });
  it.each(['', '<broken>', '<!DOCTYPE root><root/>', '<html/>', '<mxfile/>', '<mxfile>' + '<diagram/>'.repeat(5001) + '</mxfile>'])
    ('rejects empty, malformed or unsupported input %#', text => {
      expect(() => inspectFile('drawio', Buffer.from(text))).toThrow();
    });
});
