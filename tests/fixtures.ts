import { zipSync, strToU8 } from 'fflate';
import { inspectFile } from '../src/container';

export function zip(entries: Record<string,string>, level: 0 | 6 = 6) {
  return Buffer.from(zipSync(Object.fromEntries(Object.entries(entries).map(([path,s]) => [path,strToU8(s)])), { level }));
}
export const deck = (value = 'First', order = ['b','a']) => inspectFile('pptx', zip({
  'ppt/presentation.xml': `<presentation xmlns:r="urn:rels"><sldIdLst>${order.map(id => '<sldId r:id="' + id + '"/>').join('')}</sldIdLst>
    <sldSz cx="9144000" cy="6858000"/></presentation>`,
  'ppt/_rels/presentation.xml.rels': '<Relationships><Relationship Id="a" Target="slides/one.xml"/><Relationship Id="b" Target="/ppt/slides/two.xml"/></Relationships>',
  'ppt/slides/one.xml': `<sld><sp><p><r><t>${value}</t></r></p></sp></sld>`,
  'ppt/slides/two.xml': '<sld><sp><spPr><prstGeom prst="ellipse"/></spPr><p><t>Second</t></p></sp></sld>'
}));
export const graph = '<mxGraphModel><root><mxCell id="a" vertex="1" style="ellipse;fillColor=#1266ff" value="入口"><mxGeometry width="90" height="40"/></mxCell>' +
  '<mxCell id="b" vertex="1" value="&amp;lt;script&amp;gt;!" style="fillColor=url(https://example.com)"><mxGeometry x="165" width="80" height="40"/></mxCell>' +
  '<mxCell source="a" target="b" edge="1"/></root></mxGraphModel>';
