// Penerjemah antara buku kerja Lembar (snapshot Univer) dan .xlsx (ExcelJS).
import ExcelJS from 'exceljs';
import { isOwn } from './page.js';
export const APP = 'Erprama Dokumen';
const BORDER = [null, 'thin', 'hair', 'dotted', 'dashed', 'dashDot', 'dashDotDot', 'double', 'medium', 'mediumDashed', 'mediumDashDot', 'mediumDashDotDot', 'slantDashDot', 'thick'];
const HT = { 1: 'left', 2: 'center', 3: 'right', 4: 'justify', 6: 'distributed' }, VT = { 1: 'top', 2: 'middle', 3: 'bottom' };
const flip = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, +k]));
const HTi = flip(HT), VTi = flip(VT), SIDES = { t: 'top', b: 'bottom', l: 'left', r: 'right' };
export const colName = n => { let s = ''; for (n++; n; n = (n - 1) / 26 | 0) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
const a1 = r => `${colName(r.startColumn)}${r.startRow + 1}:${colName(r.endColumn)}${r.endRow + 1}`;
const parseCell = s => { const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(s); return m && { c: [...m[1]].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1, r: +m[2] - 1 }; };
const parseRange = s => { const [a, b] = s.split('!').pop().split(':'), p = parseCell(a), q = b ? parseCell(b) : p; return p && q ? { startRow: Math.min(p.r, q.r), endRow: Math.max(p.r, q.r), startColumn: Math.min(p.c, q.c), endColumn: Math.max(p.c, q.c) } : null; };
const ranges = s => String(s).split(/[\s,]+/).map(parseRange).filter(Boolean);
const argb = c => { if (!c) return; let m = /^#([0-9a-f]{6})/i.exec(c); if (m) return { argb: 'FF' + m[1].toUpperCase() }; m = /^rgba?\((\d+)\D+(\d+)\D+(\d+)/.exec(c); if (m) return { argb: 'FF' + m.slice(1, 4).map(x => (+x).toString(16).padStart(2, '0')).join('').toUpperCase() }; };
// Fungsi baru Excel wajib berawalan _xlfn. di dalam berkas.
const NEW = 'CONCAT TEXTJOIN IFS SWITCH MAXIFS MINIFS XLOOKUP XMATCH FILTER SORT SORTBY UNIQUE SEQUENCE RANDARRAY LET LAMBDA TEXTSPLIT TEXTBEFORE TEXTAFTER VSTACK HSTACK TOROW TOCOL WRAPROWS WRAPCOLS TAKE DROP CHOOSEROWS CHOOSECOLS EXPAND BYROW BYCOL MAP REDUCE SCAN MAKEARRAY IFNA XOR DAYS ISOWEEKNUM NUMBERVALUE FORMULATEXT ISFORMULA SHEET SHEETS ARABIC BASE DECIMAL UNICHAR UNICODE STDEV.S STDEV.P VAR.S VAR.P MODE.SNGL MODE.MULT PERCENTILE.INC PERCENTILE.EXC QUARTILE.INC QUARTILE.EXC RANK.EQ RANK.AVG NORM.DIST NORM.INV NORM.S.DIST NORM.S.INV T.TEST T.DIST T.INV F.TEST F.DIST CHISQ.TEST CHISQ.DIST CONFIDENCE.NORM CONFIDENCE.T COVARIANCE.P COVARIANCE.S FORECAST.LINEAR BINOM.DIST POISSON.DIST EXPON.DIST'.split(' ');
const NEWRE = new RegExp(`(?<![\\w.])(${NEW.map(f => f.replace(/\./g, '\\.')).join('|')})(?=\\()`, 'gi');
const outsideText = (f, fn) => f.split(/("(?:[^"]|"")*")/).map((p, i) => i % 2 ? p : fn(p)).join('');
export const toFile = f => outsideText(f.replace(/^=/, ''), p => p.replace(NEWRE, m => (/^(FILTER|SORT)$/i.test(m) ? '_xlfn._xlws.' : '_xlfn.') + m.toUpperCase()));
export const fromFile = f => '=' + outsideText(f, p => p.replace(/_xlfn\.|_xlws\.|_xlpm\./g, ''));
const DAY = 864e5, serial = d => d.getTime() / DAY + 25569;
const ERR = /^#(N\/A|REF!|NAME\?|DIV\/0!|NULL!|VALUE!|NUM!|SPILL!|CALC!)$/;
const res = (snap, name) => { const r = (snap.resources || []).find(x => x.name === name); try { return r?.data ? JSON.parse(r.data) : {}; } catch { return {}; } };
export const RES = { dv: 'SHEET_DATA_VALIDATION_PLUGIN', cf: 'SHEET_CONDITIONAL_FORMATTING_PLUGIN', filter: 'SHEET_FILTER_PLUGIN' };

function styleOut(s) {
  if (!s) return {}; const o = {}, f = {};
  if (s.ff) f.name = s.ff; if (s.fs) f.size = s.fs; if (s.bl) f.bold = true; if (s.it) f.italic = true; if (s.ul?.s) f.underline = true; if (s.st?.s) f.strike = true; if (s.cl?.rgb) f.color = argb(s.cl.rgb);
  if (Object.keys(f).length) o.font = { name: 'Arial', size: 11, ...f };
  const bg = argb(s.bg?.rgb); if (bg) o.fill = { type: 'pattern', pattern: 'solid', fgColor: bg };
  const al = {}; if (HT[s.ht]) al.horizontal = HT[s.ht]; if (VT[s.vt]) al.vertical = VT[s.vt]; if (s.tb === 3) al.wrapText = true; if (s.tr?.a) al.textRotation = -s.tr.a; if (s.tr?.v) al.textRotation = 'vertical'; if (s.pd?.l && s.ht === 1) al.indent = Math.round(s.pd.l / 9) || undefined;
  if (Object.keys(al).length) o.alignment = al;
  if (s.bd) { const b = {}; for (const [k, n] of Object.entries(SIDES)) if (BORDER[s.bd[k]?.s]) b[n] = { style: BORDER[s.bd[k].s], color: argb(s.bd[k].cl?.rgb) || { argb: 'FF000000' } }; if (Object.keys(b).length) o.border = b; }
  if (s.n?.pattern) o.numFmt = s.n.pattern; return o;
}
const plain = p => (p?.body?.dataStream || '').replace(/\r\n$|\n$/, '').replace(/\r/g, '\n');
export async function toXlsx(snap, images = {}) {
  const wb = new ExcelJS.Workbook(); wb.creator = APP; wb.lastModifiedBy = APP; wb.created = wb.modified = new Date(); wb.calcProperties.fullCalcOnLoad = true;
  const dv = res(snap, RES.dv), cf = res(snap, RES.cf), fl = res(snap, RES.filter), st = s => typeof s === 'string' ? snap.styles?.[s] : s;
  for (const id of snap.sheetOrder) {
    const sh = snap.sheets[id], fz = sh.freeze;
    const view = { showGridLines: sh.showGridlines !== 0 }; if (fz && (fz.xSplit > 0 || fz.ySplit > 0)) Object.assign(view, { state: 'frozen', xSplit: fz.xSplit || 0, ySplit: fz.ySplit || 0 });
    const ws = wb.addWorksheet(sh.name, { state: sh.hidden ? 'hidden' : 'visible', views: [view], properties: sh.tabColor ? { tabColor: argb(sh.tabColor) } : {} });
    ws.properties.defaultRowHeight = (sh.defaultRowHeight || 24) * .75; ws.properties.defaultColWidth = +(((sh.defaultColumnWidth || 88) - 5) / 7).toFixed(2);
    for (const [c, d] of Object.entries(sh.columnData || {})) { const col = ws.getColumn(+c + 1); if (d.w) col.width = +((d.w - 5) / 7).toFixed(2); if (d.hd) col.hidden = true; const s = st(d.s); if (s) col.style = styleOut(s); }
    for (const [r, row] of Object.entries(sh.cellData || {})) for (const [c, x] of Object.entries(row)) {
      if (!x) continue; const cell = ws.getCell(+r + 1, +c + 1), s = st(x.s);
      let v = x.v; if (x.p) v = plain(x.p); if (x.t === 3) v = v === 1 || v === true || v === '1' || v === 'TRUE'; else if (x.t === 2 && v !== '' && v != null && !isNaN(v)) v = +v; else if (x.t === 4) v = v == null ? v : String(v);
      if (typeof v === 'string' && ERR.test(v)) v = { error: v };
      const url = x.p?.body?.customRanges?.find(k => k.rangeType === 0)?.properties?.url;
      if (x.f) { cell.value = { formula: toFile(x.f), result: v ?? undefined }; }
      else if (url && !url.startsWith('#')) cell.value = { text: String(v), hyperlink: url };
      else if (v != null && v !== '') cell.value = v;
      if (s) Object.assign(cell, styleOut(s)); if (x.t === 4 && !s?.n) cell.numFmt = '@';
    }
    // Rumus turunan (si tanpa f) sudah diuraikan oleh pemanggil lewat expandShared.
    for (const [r, d] of Object.entries(sh.rowData || {})) { const row = ws.getRow(+r + 1), hh = d.ia === 0 || !d.ah ? d.h : Math.max(d.ah, 0); if (hh) row.height = hh * .75; if (d.hd) row.hidden = true; }
    for (const m of sh.mergeData || []) ws.mergeCells(m.startRow + 1, m.startColumn + 1, m.endRow + 1, m.endColumn + 1);
    if (fl[id]?.ref) { ws.autoFilter = a1(fl[id].ref); for (const r of fl[id].cachedFilteredOut || []) ws.getRow(r + 1).hidden = true; }
    for (const r of dv[id] || []) { const v = dvOut(r); if (v) for (const g of r.ranges) ws.dataValidations.add(a1(g), v); }
    let pr = 1; for (const r of cf[id] || []) { const v = cfOut(r); if (v) ws.addConditionalFormatting({ ref: r.ranges.map(a1).join(' '), rules: [{ ...v, priority: pr++, stopIfTrue: !!r.stopIfTrue }] }); }
    for (const im of images[id] || []) { const m = /^data:image\/(png|jpe?g|gif);base64,(.+)$/.exec(im.src); if (!m) continue; const n = wb.addImage({ base64: m[2], extension: m[1].replace('jpg', 'jpeg') }); ws.addImage(n, { tl: { col: im.col, row: im.row }, ext: { width: im.width, height: im.height } }); }
  }
  return new Uint8Array(await wb.xlsx.writeBuffer());
}
const strip = f => f == null ? f : String(f).replace(/^=/, ''), OPS = ['between', 'notBetween', 'equal', 'notEqual', 'greaterThan', 'lessThan', 'greaterThanOrEqual', 'lessThanOrEqual'];
function dvOut(r) {
  const err = { allowBlank: true, showErrorMessage: r.errorStyle === 1 || !!r.showErrorMessage, errorTitle: 'Isian tidak sesuai', error: r.error || 'Nilai ini tidak diizinkan.' };
  if (r.type === 'list') { let f = String(r.formula1 ?? ''); if (f.startsWith('['))  try { const a = JSON.parse(f); if (a.some(x => String(x).includes(','))) return null; f = a.join(','); } catch {} if (f.startsWith('=')) return { type: 'list', formulae: [strip(f)], ...err }; return f && f.length <= 255 ? { type: 'list', formulae: [`"${f.replace(/"/g, '""')}"`], ...err } : null; }
  if (['whole', 'decimal', 'textLength', 'date'].includes(r.type) && OPS.includes(r.operator)) { const n = v => { v = strip(v); if (r.type === 'date' && /^\d{4}-\d/.test(v)) return serial(new Date(v)); return isNaN(v) ? v : +v; }; return { type: r.type, operator: r.operator, formulae: [n(r.formula1), n(r.formula2)].filter(x => x != null && x !== '' && !Number.isNaN(x)), ...err }; }
  if (r.type === 'custom') return { type: 'custom', formulae: [strip(r.formula1)], ...err };
  return null;
}
const cfStyle = s => ({ font: { bold: s?.bl ? true : undefined, italic: s?.it ? true : undefined, color: argb(s?.cl?.rgb) }, ...(s?.bg?.rgb ? { fill: { type: 'pattern', pattern: 'solid', bgColor: argb(s.bg.rgb) } } : {}) });
const CFO = { equal: 'equal', notEqual: 'notEqual', greaterThan: 'greaterThan', lessThan: 'lessThan', between: 'between', notBetween: 'notBetween', greaterThanOrEqual: 'greaterThanOrEqual', lessThanOrEqual: 'lessThanOrEqual' };
function cfOut({ rule: r, ranges: g }) {
  if (!g?.length) return null; const tl = colName(g[0].startColumn) + (g[0].startRow + 1), abs = g.map(x => a1(x).replace(/([A-Z]+)(\d+)/g, '$$$1$$$2'))[0], ex = f => ({ type: 'expression', formulae: [f], style: cfStyle(r.style) });
  if (r.type === 'highlightCell') {
    if (r.subType === 'number' && CFO[r.operator] && r.value != null) return ex2(r);
    if (r.subType === 'formula') return ex(strip(r.value));
    if (r.subType === 'duplicateValues') return ex(`COUNTIF(${abs},${tl})>1`); if (r.subType === 'uniqueValues') return ex(`COUNTIF(${abs},${tl})=1`);
    if (r.subType === 'text') { const t = `"${String(r.value ?? '').replace(/"/g, '""')}"`; const m = { containsText: `ISNUMBER(SEARCH(${t},${tl}))`, notContainsText: `ISERROR(SEARCH(${t},${tl}))`, beginsWith: `LEFT(${tl},LEN(${t}))=${t}`, endsWith: `RIGHT(${tl},LEN(${t}))=${t}`, equal: `${tl}=${t}`, notEqual: `${tl}<>${t}`, containsBlanks: `LEN(TRIM(${tl}))=0`, notContainsBlanks: `LEN(TRIM(${tl}))>0`, containsErrors: `ISERROR(${tl})`, notContainsErrors: `NOT(ISERROR(${tl}))` }[r.operator]; return m ? ex(m) : null; }
  }
  if (r.type === 'colorScale') { const v = r.config; if (v.length < 2 || v.length > 3) return null; return { type: 'colorScale', cfvo: v.map(x => ({ type: x.value.type, value: x.value.value })), color: v.map(x => argb(x.color)) }; }
  return null;
}
const ex2 = r => ({ type: 'cellIs', operator: r.operator, formulae: [].concat(r.value), style: cfStyle(r.style) });
export function lost(snap) { // yang tidak bisa dibawa ke .xlsx
  const out = [], dv = Object.values(res(snap, RES.dv)).flat(), cf = Object.values(res(snap, RES.cf)).flat(), fl = Object.values(res(snap, RES.filter));
  if (dv.some(r => !dvOut(r))) out.push('sebagian validasi data (misalnya kotak centang)'); if (cf.some(r => !cfOut(r))) out.push('sebagian format bersyarat (misalnya bilah data dan ikon)');
  if (fl.some(f => f?.filterColumns?.length)) out.push('kriteria filter (baris tetap tersembunyi)'); return out;
}

// ---------- baca ----------
const THEME = ['FFFFFF', '000000', 'E7E6E6', '44546A', '4472C4', 'ED7D31', 'A5A5A5', 'FFC000', '5B9BD5', '70AD47', '0563C1', '954F72'];
const INDEXED = '000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333'.split(' ');
function themeOf(wb) { const x = wb._themes?.theme1; if (!x) return THEME; const g = n => { const m = new RegExp(`<a:${n}>[\\s\\S]*?(?:lastClr|srgbClr val)="([0-9A-Fa-f]{6})"`).exec(x); return m?.[1]; }; return ['lt1', 'dk1', 'lt2', 'dk2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'].map((n, i) => g(n) || THEME[i]); }
const tint = (h, t) => t ? h.match(/../g).map(x => { const v = parseInt(x, 16); return Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t).toString(16).padStart(2, '0'); }).join('') : h;
export async function fromXlsx(bytes) {
  const wb = new ExcelJS.Workbook(); await wb.xlsx.load(bytes);
  const th = themeOf(wb), own = isOwn(wb.lastModifiedBy), col = c => { if (!c) return; const h = c.argb ? c.argb.slice(-6) : c.theme != null ? tint(th[c.theme] || '000000', c.tint) : c.indexed != null ? INDEXED[c.indexed] : null; return h ? '#' + h.toLowerCase() : undefined; };
  const snap = { id: 'buku', name: 'Buku', appVersion: '1', sheetOrder: [], styles: {}, sheets: {}, resources: [] }, seen = new Map(), dv = {}, cf = {}, fl = {}, images = {}; let uid = 0, no = 0;
  const styleIn = c => {
    const s = {}, f = c.font || {}, a = c.alignment || {}, b = c.border || {}, p = c.fill;
    if (f.name) s.ff = f.name; if (f.size) s.fs = f.size; if (f.bold) s.bl = 1; if (f.italic) s.it = 1; if (f.underline && f.underline !== 'none') s.ul = { s: 1 }; if (f.strike) s.st = { s: 1 }; const fc = col(f.color); if (fc && fc !== '#000000') s.cl = { rgb: fc };
    if (p?.type === 'pattern' && p.pattern && p.pattern !== 'none') { const g = col(p.fgColor) || col(p.bgColor); if (g) s.bg = { rgb: g }; } else if (p?.type === 'gradient') { const g = col(p.stops?.[0]?.color); if (g) s.bg = { rgb: g }; }
    if (HTi[a.horizontal]) s.ht = HTi[a.horizontal]; else if (a.horizontal === 'centerContinuous') s.ht = 2; s.vt = VTi[a.vertical] || 3; if (a.wrapText) s.tb = 3; if (a.textRotation === 'vertical') s.tr = { a: 0, v: 1 }; else if (a.textRotation) s.tr = { a: -a.textRotation }; if (a.indent) s.pd = { l: a.indent * 9 };
    const bd = {}; for (const [k, n] of Object.entries(SIDES)) { const i = BORDER.indexOf(b[n]?.style); if (i > 0) bd[k] = { s: i, cl: { rgb: col(b[n].color) || '#000000' } }; } if (Object.keys(bd).length) s.bd = bd;
    if (c.numFmt && c.numFmt !== 'General') s.n = { pattern: typeof c.numFmt === 'string' ? c.numFmt : c.numFmt.formatCode };
    const k = JSON.stringify(s); if (!seen.has(k)) { const id = 's' + seen.size; seen.set(k, id); snap.styles[id] = s; } return seen.get(k);
  };
  wb.eachSheet(ws => {
    const id = 'lembar' + (++no), v = ws.views?.[0] || {}; snap.sheetOrder.push(id);
    const sh = snap.sheets[id] = { id, name: ws.name, hidden: ws.state === 'visible' ? 0 : 1, rowCount: Math.max(200, ws.rowCount + 50), columnCount: Math.max(26, ws.columnCount + 5), defaultRowHeight: Math.round((ws.properties.defaultRowHeight || 15) / .75), defaultColumnWidth: Math.round((ws.properties.defaultColWidth || 8.43) * 7 + 5), cellData: {}, rowData: {}, columnData: {}, mergeData: [], showGridlines: v.showGridLines === false ? 0 : 1 };
    const tc = col(ws.properties.tabColor); if (tc) sh.tabColor = tc;
    if (v.state === 'frozen') sh.freeze = { xSplit: v.xSplit || 0, ySplit: v.ySplit || 0, startRow: v.ySplit || -1, startColumn: v.xSplit || -1 };
    (ws.columns || []).forEach((c, i) => { if (i > 16000) return; const d = {}; if (c.width) d.w = Math.round(c.width * 7 + 5); if (c.hidden) d.hd = 1; if (Object.keys(d).length) sh.columnData[i] = d; });
    ws.eachRow({ includeEmpty: true }, (row, n) => {
      const d = {}; if (row.height) { d.h = Math.round(row.height / .75); d.ia = 0; } if (row.hidden) d.hd = 1; if (Object.keys(d).length) sh.rowData[n - 1] = d;
      row.eachCell({ includeEmpty: true }, (c, k) => {
        const x = {}; let y = c.value; const slave = c.isMerged && c.master !== c;
        if (!slave) {
          if (c.formula) { x.f = fromFile(c.formula); y = c.result; } else if (y && typeof y === 'object' && 'formula' in y) y = y.result;
          if (y instanceof Date) { x.v = serial(y); x.t = 2; }
          else if (typeof y === 'number') { x.v = y; x.t = 2; } else if (typeof y === 'boolean') { x.v = y ? 1 : 0; x.t = 3; }
          else if (typeof y === 'string') { x.v = y; x.t = c.numFmt === '@' && y.trim() && !isNaN(y) ? 4 : 1; }
          else if (y?.error) { x.v = y.error; x.t = 1; } else if (y?.richText) { x.v = y.richText.map(q => q.text).join(''); x.t = 1; }
          else if (y?.hyperlink || y?.text != null) { const t = typeof y.text === 'object' ? (y.text?.richText || []).map(q => q.text).join('') : String(y.text ?? y.hyperlink); x.v = t; x.t = 1; if (t && /^(https?|mailto):/i.test(y.hyperlink || '')) { delete x.v; x.p = { id: 'd', documentStyle: {}, body: { dataStream: t + '\r\n', textRuns: [], paragraphs: [{ startIndex: t.length }], customRanges: [{ rangeId: 'l' + (++uid), rangeType: 0, startIndex: 0, endIndex: t.length - 1, properties: { url: y.hyperlink } }] } }; } }
        }
        if (Object.keys(c.style || {}).length) { const s = styleIn(c); if (Object.keys(snap.styles[s]).length) x.s = s; }
        if (Object.keys(x).length) (sh.cellData[n - 1] ||= {})[k - 1] = x;
      });
    });
    for (const m of ws.model.merges || []) { const r = parseRange(m); if (r) sh.mergeData.push(r); }
    const af = ws.autoFilter; if (af) { const r = typeof af === 'string' ? parseRange(af) : null; if (r) fl[id] = { ref: r }; }
    const byRule = new Map(); for (const [adr, q] of Object.entries(ws.dataValidations?.model || {})) { const k = JSON.stringify(q); byRule.set(k, [...(byRule.get(k) || []), ...ranges(adr.replace(/^range:/, ''))]); }
    for (const [k, g] of byRule) { const q = JSON.parse(k); let f1 = q.formulae?.[0], f2 = q.formulae?.[1]; if (q.type === 'list') f1 = /^".*"$/.test(f1) ? JSON.stringify(f1.slice(1, -1).replace(/""/g, '"').split(',').map(z => z.trim())) : '=' + f1; else if (q.type === 'custom') f1 = '=' + f1; else if (q.type === 'date') [f1, f2] = [f1, f2].map(z => z ? new Date(z).toISOString().slice(0, 10) : z); if (!['list', 'whole', 'decimal', 'textLength', 'date', 'custom'].includes(q.type)) continue; (dv[id] ||= []).push({ uid: 'v' + (++uid), type: q.type, operator: q.operator || 'between', formula1: f1 == null ? undefined : String(f1), formula2: f2 == null ? undefined : String(f2), ranges: merge(g), allowBlank: true, errorStyle: q.showErrorMessage ? 1 : 2, showErrorMessage: !!q.showErrorMessage, ...(q.error ? { error: q.error } : {}) }); }
    for (const q of ws.conditionalFormattings || []) for (const r of q.rules || []) {
      const s = r.style || {}, style = {}; const bg = col(s.fill?.bgColor) || col(s.fill?.fgColor), fc = col(s.font?.color); if (bg) style.bg = { rgb: bg }; if (fc) style.cl = { rgb: fc }; if (s.font?.bold) style.bl = 1; if (s.font?.italic) style.it = 1;
      const F = r.formulae || [], N = F.map(z => +z); let rule = null;
      if (r.type === 'cellIs' && N.length && !N.some(Number.isNaN)) rule = { type: 'highlightCell', subType: 'number', operator: r.operator, value: /etween/.test(r.operator) ? N.slice(0, 2) : N[0], style };
      else if (r.type === 'expression' && F[0]) rule = { type: 'highlightCell', subType: 'formula', value: '=' + strip(F[0]), style };
      else if (r.type === 'containsText' && r.text) rule = { type: 'highlightCell', subType: 'text', operator: 'containsText', value: r.text, style };
      else if (r.type === 'colorScale' && r.cfvo) rule = { type: 'colorScale', config: r.cfvo.map((z, i) => ({ index: i, color: col(r.color[i]) || '#ffffff', value: { type: z.type, value: z.value } })) };
      if (rule) (cf[id] ||= []).push({ cfId: 'c' + (++uid), ranges: ranges(q.ref), stopIfTrue: !!r.stopIfTrue, rule });
    }
    for (const im of ws.getImages()) { const m = wb.getImage(+im.imageId); if (!m?.buffer || !['png', 'jpeg', 'jpg', 'gif'].includes(m.extension)) continue; let b = ''; const u = new Uint8Array(m.buffer); for (let i = 0; i < u.length; i += 32768) b += String.fromCharCode(...u.subarray(i, i + 32768)); const { tl, br, ext } = im.range, cw = c => sh.columnData[c]?.w ?? sh.defaultColumnWidth, rh = r => sh.rowData[r]?.h ?? sh.defaultRowHeight, span = (a, z, f) => { let t = 0; for (let i = Math.floor(a); i < z; i++) t += f(i) * (Math.min(z, i + 1) - Math.max(a, i)); return t; }; (images[id] ||= []).push({ src: `data:image/${m.extension.replace('jpg', 'jpeg')};base64,${btoa(b)}`, col: tl.col, row: tl.row, width: ext?.width || (br ? span(tl.col, br.col, cw) : 300), height: ext?.height || (br ? span(tl.row, br.row, rh) : 200) }); }
  });
  if (!snap.sheetOrder.length) throw new Error('Buku kerja ini tidak punya lembar');
  for (const [k, d] of [['dv', dv], ['cf', cf], ['filter', fl]]) if (Object.keys(d).length) snap.resources.push({ name: RES[k], data: JSON.stringify(d) });
  return { snap, images, own };
}
function merge(g) { // ExcelJS memecah rentang per sel; satukan kembali per kolom
  const cells = []; for (const r of g) if (r.startRow === r.endRow && r.startColumn === r.endColumn) cells.push(r); const rest = g.filter(r => !cells.includes(r));
  cells.sort((a, b) => a.startColumn - b.startColumn || a.startRow - b.startRow); const col = []; for (const r of cells) { const l = col.at(-1); if (l && l.startColumn === r.startColumn && l.endRow + 1 === r.startRow) l.endRow = r.endRow; else col.push({ ...r }); }
  const out = []; for (const r of col) { const l = out.at(-1); if (l && l.endColumn + 1 === r.startColumn && l.startRow === r.startRow && l.endRow === r.endRow) l.endColumn = r.endColumn; else out.push(r); } return [...rest, ...out];
}
export function parseCsv(text) {
  text = text.replace(/^\uFEFF/, ''); let sep = /^sep=(.)\r?\n/i.exec(text); if (sep) { text = text.slice(sep[0].length); sep = sep[1]; } else { const l = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, ''); sep = [';', '\t', ','].map(s => [s, l.split(s).length]).sort((a, b) => b[1] - a[1])[0][0]; }
  const rows = [[]]; let cur = '', q = false; const end = () => { rows.at(-1).push(cur); cur = ''; };
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"' && !cur) q = true; else if (c === sep) end(); else if (c === '\n') { end(); rows.push([]); } else if (c !== '\r') cur += c; }
  end(); if (rows.at(-1).length === 1 && rows.at(-1)[0] === '') rows.pop(); return rows;
}
export function csvSnap(rows) {
  const cellData = {}; rows.forEach((r, i) => r.forEach((v, j) => { if (v === '') return; const n = /^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(v); (cellData[i] ||= {})[j] = n ? { v: +v, t: 2 } : { v, t: /^[\d+]/.test(v) && !isNaN(v) ? 4 : 1 }; }));
  return { id: 'buku', name: 'Buku', sheetOrder: ['l1'], styles: {}, sheets: { l1: { id: 'l1', name: 'Lembar1', rowCount: Math.max(200, rows.length + 50), columnCount: Math.max(26, ...rows.slice(0, 5000).map(r => r.length + 3)), cellData } } };
}
