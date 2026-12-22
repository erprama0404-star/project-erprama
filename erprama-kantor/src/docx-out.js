// JSON Naskah -> .docx
import { AlignmentType, BorderStyle, Document, ExternalHyperlink, Footer, Header, HeadingLevel, ImageRun, LevelFormat, LineRuleType, PageBreak, PageNumber, PageOrientation, Packer, Paragraph, ShadingType, Table, TableCell, TableLayoutType, TableRow, TabStopType, TextRun, WidthType } from 'docx';
import { pageGeometry, SIZES } from './page.js';
export const APP = 'Erprama Dokumen';
const TW = 15, hex = c => { if (!c) return undefined; if (/^#[0-9a-f]{6}$/i.test(c)) return c.slice(1).toUpperCase(); if (/^#[0-9a-f]{3}$/i.test(c)) return [...c.slice(1)].map(x => x + x).join('').toUpperCase(); const m = c.match(/^rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/); return m ? m.slice(1).map(x => (+x).toString(16).padStart(2, '0')).join('').toUpperCase() : undefined; };
const halfPt = s => { const n = parseFloat(s); return n ? Math.round((/px$/.test(s) ? n * 0.75 : n) * 2) : undefined; };
const ALIGN = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED };

function runs(nodes = [], base = {}) {
  const out = [];
  for (const n of nodes) {
    const m = Object.fromEntries((n.marks || []).map(x => [x.type, x.attrs || {}])), ts = m.textStyle || {};
    if (n.type === 'image') { const im = image(n.attrs); if (im) out.push(im); continue; }
    if (n.type === 'hardBreak') { out.push(new TextRun({ break: 1 })); continue; }
    if (n.type !== 'text') continue;
    const o = { ...base, bold: m.bold ? true : base.bold, italics: m.italic ? true : undefined, underline: m.underline || m.link ? {} : undefined, strike: m.strike ? true : undefined, superScript: m.superscript ? true : undefined, subScript: m.subscript ? true : undefined, color: hex(ts.color) || (m.link ? '1450B8' : undefined), size: halfPt(ts.fontSize) || base.size, font: ts.fontFamily ? ts.fontFamily.split(',')[0].replace(/["']/g, '').trim() : m.code ? 'Consolas' : base.font };
    const back = hex(m.highlight?.color) || hex(ts.backgroundColor) || (m.highlight ? 'FFF176' : undefined);
    if (back) o.shading = { type: ShadingType.CLEAR, fill: back, color: 'auto' };
    const r = new TextRun({ ...o, text: n.text });
    out.push(m.link?.href ? new ExternalHyperlink({ link: m.link.href, children: [r] }) : r);
  }
  return out;
}
function image({ src, width, height, alt }) {
  const m = /^data:image\/(png|jpe?g|gif|bmp);base64,(.+)$/i.exec(src || ''); if (!m) return null;
  const data = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0));
  return new ImageRun({ type: m[1].replace('jpeg', 'jpg').toLowerCase(), data, transformation: { width: Math.round(width || 300), height: Math.round(height || 200) }, altText: { name: alt || 'Gambar', title: alt || '', description: alt || '' } });
}
export async function toDocx(json, page, sizes = {}) {
  let inst = 0;
  const g = pageGeometry(page), cw = Math.round(g.contentWidth);
  const para = (n, extra = {}) => {
    const a = n.attrs || {}, isH = n.type === 'heading', o = { ...extra };
    const c = (n.content || []).map(x => x.type === 'image' ? { ...x, attrs: { ...x.attrs, ...fit(x.attrs, sizes[x.attrs.src], cw) } } : x);
    if (isH) o.heading = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3][a.level - 1];
    if (a.textAlign && a.textAlign !== 'left') o.alignment = ALIGN[a.textAlign];
    const sp = { ...(extra.spacing || {}) };
    if (a.lineHeight) { sp.line = Math.round(a.lineHeight * 240); sp.lineRule = LineRuleType.AUTO; }
    if (a.spaceBefore != null) sp.before = a.spaceBefore * 20; if (a.spaceAfter != null) sp.after = a.spaceAfter * 20;
    if (Object.keys(sp).length) o.spacing = sp;
    if (a.indent || a.firstLine || extra.indent) o.indent = { ...(a.indent ? { left: a.indent * 720 } : {}), ...(extra.indent || {}), ...(a.firstLine ? { firstLine: 720 } : {}) };
    return new Paragraph({ ...o, children: runs(c, extra.run) });
  };
  const blocks = (nodes = [], ctx = {}) => nodes.flatMap(n => {
    switch (n.type) {
      case 'paragraph': case 'heading': return [para(n, ctx)];
      case 'bulletList': case 'orderedList': {
        const ref = n.type === 'bulletList' ? 'titik' : 'nomor', level = Math.min(8, ctx.level ?? 0), instance = ++inst;
        return (n.content || []).flatMap(li => (li.content || []).flatMap((c, i) => /List$/.test(c.type) ? blocks([c], { level: level + 1 }) : i === 0 && /paragraph|heading/.test(c.type) ? [para(c, { numbering: { reference: ref, level, instance }, spacing: { after: 40 } })] : blocks([c], { indent: { left: 720 * (level + 1) }, spacing: { after: 40 } })));
      }
      case 'blockquote': return blocks(n.content, { ...ctx, indent: { left: 210 }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: 'B9BFD0', space: 8 } } });
      case 'codeBlock': return (n.content?.[0]?.text || '').split('\n').map(t => new Paragraph({ spacing: { after: 0 }, shading: { type: ShadingType.CLEAR, fill: 'F1F2F6', color: 'auto' }, children: [new TextRun({ text: t, font: 'Consolas', size: 20 })] }));
      case 'horizontalRule': return [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '7D849B', space: 1 } }, children: [] })];
      case 'pageBreak': return [new Paragraph({ spacing: { after: 0 }, children: [new PageBreak()] })];
      case 'table': return table(n);
      default: return n.content ? blocks(n.content, ctx) : [];
    }
  });
  function table(n) {
    const cols = Math.max(...n.content.map(r => (r.content || []).reduce((s, c) => s + (c.attrs?.colspan || 1), 0)));
    const w = Array(cols).fill(0);
    for (const r of n.content) { let i = 0; if ((r.content || []).reduce((s, c) => s + (c.attrs?.colspan || 1), 0) !== cols) continue; for (const c of r.content) { const k = c.attrs?.colspan || 1; (c.attrs?.colwidth || []).forEach((x, j) => { if (x) w[i + j] = x; }); i += k; } }
    const known = w.reduce((a, b) => a + b, 0), empty = w.filter(x => !x).length, fill = empty ? Math.max(25, (cw - known) / empty) : 0;
    let widths = w.map(x => x || fill); const tot = widths.reduce((a, b) => a + b, 0); widths = widths.map(x => Math.round(x * Math.min(1, cw / tot) * TW));
    return [new Table({ layout: TableLayoutType.FIXED, width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, margins: { top: 60, bottom: 60, left: 105, right: 105 },
      rows: n.content.map(r => new TableRow({ cantSplit: true, children: (r.content || []).map(c => new TableCell({ columnSpan: c.attrs?.colspan > 1 ? c.attrs.colspan : undefined, rowSpan: c.attrs?.rowspan > 1 ? c.attrs.rowspan : undefined, shading: c.attrs?.background ? { type: ShadingType.CLEAR, fill: hex(c.attrs.background), color: 'auto' } : undefined, children: ensure(blocks(c.content, { spacing: { after: 0 }, run: c.type === 'tableHeader' ? { bold: true } : {} })) })) })) }),
      ];
  }
  const ensure = a => a.length && a.at(-1) instanceof Paragraph ? a : [...a, new Paragraph({})];
  const lv = f => Array.from({ length: 9 }, (_, i) => ({ level: i, alignment: AlignmentType.LEFT, ...f(i), style: { paragraph: { indent: { left: 720 * (i + 1), hanging: 360 } } } }));
  const sz = SIZES[page.size] || SIZES.A4, cm = v => Math.round(v * 567), H = (size, before, after) => ({ run: { font: 'Arial', size, bold: true, color: '111111' }, paragraph: { spacing: { before, after, line: 240, lineRule: LineRuleType.AUTO } } });
  const foot = [...(page.footer ? [new TextRun(page.footer)] : []), ...(page.pageNumber ? [new TextRun({ children: ['\t', PageNumber.CURRENT] })] : [])];
  const doc = new Document({
    creator: APP, lastModifiedBy: APP,
    styles: { default: { document: { run: { font: 'Arial', size: 22 }, paragraph: { spacing: { after: 160, line: 276, lineRule: LineRuleType.AUTO } } }, heading1: H(40, 240, 120), heading2: H(32, 200, 100), heading3: H(26, 160, 80) } },
    numbering: { config: [{ reference: 'titik', levels: lv(i => ({ format: LevelFormat.BULLET, text: ['•', '◦', '▪'][i % 3] })) }, { reference: 'nomor', levels: lv(i => ({ format: [LevelFormat.DECIMAL, LevelFormat.LOWER_LETTER, LevelFormat.LOWER_ROMAN][i % 3], text: `%${i + 1}.` })) }] },
    sections: [{
      properties: { page: { size: { width: Math.round(sz[0] * 56.7), height: Math.round(sz[1] * 56.7), orientation: page.landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT }, margin: { top: cm(page.top), right: cm(page.right), bottom: cm(page.bottom), left: cm(page.left) } } },
      headers: page.header ? { default: new Header({ children: [new Paragraph(page.header)] }) } : undefined,
      footers: foot.length ? { default: new Footer({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: cw * TW }], children: foot })] }) } : undefined,
      children: ensure(blocks(json.content))
    }]
  });
  return new Uint8Array(await (await Packer.toBlob(doc)).arrayBuffer());
}
export function fit(a, nat, max) { const nw = nat?.w || 300, nh = nat?.h || 200, w = Math.min(a.width || nw, max); return { width: w, height: w * nh / nw }; }
