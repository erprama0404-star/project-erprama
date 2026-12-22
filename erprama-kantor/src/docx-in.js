// .docx -> JSON Naskah. Membaca XML langsung agar huruf, warna, dan perataan tetap terbawa.
import JSZip from 'jszip';
import { defaultPage, SIZES } from './page.js';
const kids = (e, n) => e ? [...e.children].filter(c => c.localName === n) : [];
const kid = (e, ...path) => path.reduce((x, n) => x && [...x.children].find(c => c.localName === n), e);
const at = (e, n) => e ? ([...e.attributes].find(a => a.localName === n)?.value ?? null) : null;
const on = e => !!e && !/^(0|false|off|none)$/.test(at(e, 'val') ?? '1');
const HL = { yellow: '#ffff00', green: '#00ff00', cyan: '#00ffff', magenta: '#ff00ff', blue: '#0000ff', red: '#ff0000', darkBlue: '#000080', darkCyan: '#008080', darkGreen: '#008000', darkMagenta: '#800080', darkRed: '#800000', darkYellow: '#808000', darkGray: '#808080', lightGray: '#c0c0c0', black: '#000000' };
const color = v => v && /^[0-9a-f]{6}$/i.test(v) ? '#' + v.toLowerCase() : null;

export async function fromDocx(bytes) {
  const zip = await JSZip.loadAsync(bytes);
  const xml = async p => { const f = zip.file(p); if (!f) return null; const d = new DOMParser().parseFromString(await f.async('string'), 'application/xml'); if (d.querySelector('parsererror')) throw new Error('Isi berkas rusak'); return d.documentElement; };
  const doc = await xml('word/document.xml'); if (!doc) throw new Error('Ini bukan berkas .docx yang sah');
  const relsX = await xml('word/_rels/document.xml.rels'), rels = {};
  for (const r of relsX?.children || []) rels[at(r, 'Id')] = at(r, 'Target');
  const core = await xml('docProps/core.xml'), own = kid(core, 'lastModifiedBy')?.textContent === 'Erprama Kantor';
  const themeX = await xml('word/theme/theme1.xml'), fonts = themeX ? { major: at(themeX.querySelector('majorFont > latin') || [...themeX.getElementsByTagNameNS('*', 'majorFont')][0]?.children[0], 'typeface'), minor: at([...themeX.getElementsByTagNameNS('*', 'minorFont')][0]?.children[0], 'typeface') } : {};

  const rp = e => { // properti huruf
    const o = {}; if (!e) return o;
    for (const c of e.children) switch (c.localName) {
      case 'b': o.b = on(c); break; case 'i': o.i = on(c); break; case 'strike': case 'dstrike': o.s = on(c); break;
      case 'u': o.u = on(c); break; case 'color': o.color = color(at(c, 'val')); break;
      case 'sz': o.sz = +at(c, 'val') / 2; break; case 'highlight': o.hl = HL[at(c, 'val')] || null; break;
      case 'shd': o.shd = color(at(c, 'fill')); break; case 'vertAlign': o.va = at(c, 'val'); break; case 'vanish': o.hide = on(c); break;
      case 'caps': o.caps = on(c); break;
      case 'rFonts': { const t = at(c, 'asciiTheme'); const f = t ? fonts[t.startsWith('major') ? 'major' : 'minor'] : at(c, 'ascii'); if (f) o.font = f; }
    } return o;
  };
  const pp = e => {
    const o = {}; if (!e) return o;
    const jc = at(kid(e, 'jc'), 'val'); if (jc) o.jc = { both: 'justify', distribute: 'justify', end: 'right', start: 'left' }[jc] || jc;
    const s = kid(e, 'spacing'); if (s) { const l = at(s, 'line'), r = at(s, 'lineRule'); if (l && (!r || r === 'auto')) o.line = l / 240; if (at(s, 'before')) o.before = at(s, 'before') / 20; if (at(s, 'after')) o.after = at(s, 'after') / 20; }
    const i = kid(e, 'ind'); if (i) { o.left = +(at(i, 'left') ?? at(i, 'start') ?? 0); if (at(i, 'firstLine')) o.first = +at(i, 'firstLine') > 0; }
    const n = kid(e, 'numPr'); if (n) o.num = { id: at(kid(n, 'numId'), 'val'), lvl: +(at(kid(n, 'ilvl'), 'val') || 0) };
    const ol = kid(e, 'outlineLvl'); if (ol) o.outline = +at(ol, 'val');
    if (on(kid(e, 'pageBreakBefore'))) o.pb = true;
    return o;
  };
  const stylesX = await xml('word/styles.xml'), raw = {}, memo = {};
  let normal = null;
  for (const s of kids(stylesX, 'style')) { const id = at(s, 'styleId'); raw[id] = { s, based: at(kid(s, 'basedOn'), 'val'), name: (at(kid(s, 'name'), 'val') || '').toLowerCase() }; if (at(s, 'type') === 'paragraph' && at(s, 'default') === '1') normal = id; }
  const dd = kid(stylesX, 'docDefaults'), dr = rp(kid(dd, 'rPrDefault', 'rPr')), dp = pp(kid(dd, 'pPrDefault', 'pPr'));
  const style = (id, depth = 0) => { if (!raw[id] || depth > 20) return { r: {}, p: {} }; if (memo[id]) return memo[id]; const b = raw[id].based ? style(raw[id].based, depth + 1) : { r: {}, p: {} }; const hd = /^heading ([1-9])$/.exec(raw[id].name); return memo[id] = { r: { ...b.r, ...rp(kid(raw[id].s, 'rPr')) }, p: { ...b.p, ...pp(kid(raw[id].s, 'pPr')) }, h: hd ? Math.min(3, +hd[1]) : raw[id].name === 'title' ? 1 : b.h }; };
  const numX = await xml('word/numbering.xml'), abs = {}, nums = {};
  for (const a of kids(numX, 'abstractNum')) abs[at(a, 'abstractNumId')] = Object.fromEntries(kids(a, 'lvl').map(l => [at(l, 'ilvl'), { fmt: at(kid(l, 'numFmt'), 'val'), start: +(at(kid(l, 'start'), 'val') || 1) }]));
  for (const n of kids(numX, 'num')) nums[at(n, 'numId')] = abs[at(kid(n, 'abstractNumId'), 'val')] || {};

  const media = {};
  async function pic(node) {
    const blip = node.getElementsByTagNameNS('*', 'blip')[0], id = at(blip, 'embed'), t = rels[id]; if (!t) return null;
    const p = t.startsWith('/') ? t.slice(1) : 'word/' + t.replace(/^\.\//, ''), ext = p.split('.').pop().toLowerCase();
    const mime = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', gif: 'gif', bmp: 'bmp', webp: 'webp' }[ext]; if (!mime || !zip.file(p)) return null;
    media[p] ||= `data:image/${mime};base64,` + await zip.file(p).async('base64');
    const x = node.getElementsByTagNameNS('*', 'extent')[0], w = x ? +at(x, 'cx') / 9525 : null;
    return { type: 'image', attrs: { src: media[p], width: w ? Math.round(w) : null, alt: at(node.getElementsByTagNameNS('*', 'docPr')[0], 'descr') || null } };
  }
  const marks = (o, base, href) => {
    const m = [], ts = {};
    if (o.b && !base.b) m.push({ type: 'bold' }); if (o.i) m.push({ type: 'italic' }); if (o.s) m.push({ type: 'strike' });
    if (o.u && !href) m.push({ type: 'underline' });
    if (o.va === 'superscript') m.push({ type: 'superscript' }); if (o.va === 'subscript') m.push({ type: 'subscript' });
    if (o.color && !href && !/^#(111111|000000)$/.test(o.color)) ts.color = o.color;
    if (o.sz && o.sz !== base.sz) ts.fontSize = o.sz + 'pt'; if (o.font && o.font !== 'Arial') ts.fontFamily = o.font;
    if (Object.keys(ts).length) m.push({ type: 'textStyle', attrs: ts });
    const hl = o.hl || o.shd; if (hl && hl !== '#ffffff') m.push({ type: 'highlight', attrs: { color: hl } });
    if (href) m.push({ type: 'link', attrs: { href } });
    return m;
  };
  async function inline(e, st, base, out, href) {
    for (const c of e.children) switch (c.localName) {
      case 'r': {
        const pr = kid(c, 'rPr'), cs = at(kid(pr, 'rStyle'), 'val'), o = { ...dr, ...st.r, ...(cs ? style(cs).r : {}), ...rp(pr) }; if (o.hide) break;
        const m = marks(o, base, href), put = t => { if (o.caps) t = t.toUpperCase(); const l = out.at(-1); if (l?.type === 'text' && JSON.stringify(l.marks) === JSON.stringify(m)) l.text += t; else out.push({ type: 'text', text: t, marks: m }); };
        for (const x of c.children) {
          if (x.localName === 't') { if (x.textContent) put(x.textContent); }
          else if (x.localName === 'tab') put('\t');
          else if (x.localName === 'noBreakHyphen') put('\u2011');
          else if (x.localName === 'br' || x.localName === 'cr') out.push({ type: at(x, 'type') === 'page' ? 'PB' : 'hardBreak' });
          else if (x.localName === 'drawing') { const p = await pic(x); if (p) out.push(p); }
          else if (x.localName === 'AlternateContent') { const d = x.getElementsByTagNameNS('*', 'drawing')[0]; const p = d && await pic(d); if (p) out.push(p); }
        } break;
      }
      case 'hyperlink': { const t = rels[at(c, 'id')]; await inline(c, st, base, out, t && /^(https?|mailto):/i.test(t) ? t : undefined); break; }
      case 'ins': case 'smartTag': case 'fldSimple': await inline(c, st, base, out, href); break;
      case 'sdt': if (kid(c, 'sdtContent')) await inline(kid(c, 'sdtContent'), st, base, out, href);
    }
  }
  const BH = { 1: 20, 2: 16, 3: 13 };
  async function blocks(e, inCell) {
    const flat = [];
    for (const c of e.children) {
      if (c.localName === 'sdt') { if (kid(c, 'sdtContent')) flat.push(...(await blocks(kid(c, 'sdtContent'), inCell)).map(n => ({ n }))); }
      else if (c.localName === 'tbl') flat.push({ n: await table(c) });
      else if (c.localName === 'p') {
        const pr = kid(c, 'pPr'), sid = at(kid(pr, 'pStyle'), 'val') || normal, st = style(sid), p = { ...dp, ...st.p, ...pp(pr) }, lvl = st.h || (p.outline <= 2 ? p.outline + 1 : 0);
        const out = []; await inline(c, st, lvl ? { b: true, sz: BH[lvl] } : { sz: 11 }, out);
        const a = {}, list = p.num && p.num.id !== '0' && nums[p.num.id];
        if (p.jc && p.jc !== 'left') a.textAlign = p.jc;
        if (p.line && Math.abs(p.line - (lvl ? 1 : 1.15)) > 0.02) a.lineHeight = +p.line.toFixed(2);
        const defA = list ? 2 : inCell ? 0 : lvl ? [0, 6, 5, 4][lvl] : 8, defB = lvl ? [0, 12, 10, 8][lvl] : 0;
        if ((p.after || 0) !== defA) a.spaceAfter = p.after || 0; if ((p.before || 0) !== defB) a.spaceBefore = p.before || 0;
        if (!list && p.left > 0) a.indent = Math.min(10, Math.round(p.left / 720)); if (p.first && !list) a.firstLine = true;
        if (p.pb && flat.length && !inCell) flat.push({ n: { type: 'pageBreak' } });
        const mk = content => ({ type: lvl ? 'heading' : 'paragraph', attrs: lvl ? { ...a, level: lvl } : a, ...(content.length ? { content } : {}) });
        const bdr = kid(pr, 'pBdr', 'bottom'); if (!out.length && bdr && !inCell) { flat.push({ n: { type: 'horizontalRule' } }); continue; }
        if (out.some(x => x.type === 'PB')) { let cur = []; for (const x of out) if (x.type === 'PB') { if (cur.length) flat.push({ n: mk(cur) }); cur = []; if (!inCell) flat.push({ n: { type: 'pageBreak' } }); } else cur.push(x); if (cur.length) flat.push({ n: mk(cur) }); continue; }
        const L = list && list[p.num.lvl];
        flat.push({ n: mk(out), list: L ? { id: p.num.id, lvl: p.num.lvl, type: L.fmt === 'bullet' || L.fmt === 'none' ? 'bulletList' : 'orderedList', start: L.start } : null });
      }
    }
    const res = []; let stack = [];
    for (const { n, list } of flat) {
      if (!list) { stack = []; res.push(n); continue; }
      while (stack.length && (stack.at(-1).lvl > list.lvl || (stack.at(-1).lvl === list.lvl && (stack.at(-1).id !== list.id || stack.at(-1).node.type !== list.type)))) stack.pop();
      if (!stack.length || stack.at(-1).lvl < list.lvl) {
        const node = { type: list.type, content: [], ...(list.type === 'orderedList' ? { attrs: { start: list.start } } : {}) };
        const parent = stack.at(-1); parent ? parent.node.content.at(-1).content.push(node) : res.push(node); stack.push({ lvl: list.lvl, id: list.id, node });
      }
      const item = n.type === 'heading' ? { ...n, type: 'paragraph', attrs: { ...n.attrs, level: undefined } } : n; if (item.attrs) delete item.attrs.level;
      stack.at(-1).node.content.push({ type: 'listItem', content: [item] });
    }
    return res;
  }
  async function table(t) {
    const grid = kids(kid(t, 'tblGrid'), 'gridCol').map(g => Math.round(+at(g, 'w') / 15)), rows = [], open = {};
    for (const tr of kids(t, 'tr')) {
      const cells = []; let col = +(at(kid(tr, 'trPr', 'gridBefore'), 'val') || 0);
      for (const tc of [...kids(tr, 'tc'), ...kids(tr, 'sdt').flatMap(s => kids(kid(s, 'sdtContent'), 'tc'))]) {
        const pr = kid(tc, 'tcPr'), span = +(at(kid(pr, 'gridSpan'), 'val') || 1), vm = kid(pr, 'vMerge');
        if (vm && at(vm, 'val') !== 'restart' && open[col]) { open[col].attrs.rowspan++; col += span; continue; }
        const w = grid.slice(col, col + span), content = await blocks(tc, true);
        const cell = { type: 'tableCell', attrs: { colspan: span, rowspan: 1, colwidth: w.length === span && w.every(Boolean) ? w : null, background: color(at(kid(pr, 'shd'), 'fill')) }, content: content.length ? content : [{ type: 'paragraph' }] };
        if (vm) open[col] = cell; else delete open[col];
        cells.push(cell); col += span;
      }
      rows.push({ type: 'tableRow', content: cells });
    }
    return rows.some(r => r.content.length) ? { type: 'table', content: rows.filter(r => r.content.length) } : { type: 'paragraph' };
  }
  const body = kid(doc, 'body'), page = defaultPage(), sect = kid(body, 'sectPr') || [...doc.getElementsByTagNameNS('*', 'sectPr')].at(-1);
  const ps = kid(sect, 'pgSz'), pm = kid(sect, 'pgMar');
  if (ps) { let w = at(ps, 'w') / 56.7, ht = at(ps, 'h') / 56.7; page.landscape = w > ht; if (w > ht) [w, ht] = [ht, w]; const best = Object.entries(SIZES).map(([k, s]) => [k, Math.abs(s[0] - w) + Math.abs(s[1] - ht)]).sort((a, b) => a[1] - b[1])[0]; page.size = best[0]; }
  if (pm) for (const s of ['top', 'right', 'bottom', 'left']) { const v = Math.abs(+at(pm, s)) / 567; if (v >= 0 && v < 10) page[s] = +v.toFixed(2); }
  for (const [n, k] of [['headerReference', 'header'], ['footerReference', 'footer']]) {
    const ref = kids(sect, n).find(x => at(x, 'type') === 'default'), t = ref && rels[at(ref, 'id')]; const x = t && await xml('word/' + t.replace(/^\/?(word\/)?/, '')); if (!x) continue;
    page[k] = [...x.getElementsByTagNameNS('*', 'p')].map(p => [...p.getElementsByTagNameNS('*', 't')].map(e => e.textContent).join('')).filter(Boolean).join(' ').trim();
    if (k === 'footer' && [...x.getElementsByTagNameNS('*', 'instrText')].some(i => /\bPAGE\b/.test(i.textContent))) { page.pageNumber = true; if (/^\d*$/.test(page.footer)) page.footer = ''; }
  }
  const content = await blocks(body, false);
  // Word mewajibkan paragraf kosong setelah tabel di akhir; editor menambahkannya sendiri.
  return { json: { type: 'doc', content: content.length ? content : [{ type: 'paragraph' }] }, page, own };
}
