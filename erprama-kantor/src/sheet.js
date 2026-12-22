import { createUniver, LocaleType, mergeLocales, defaultTheme } from '@univerjs/presets';
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core'; import a from '@univerjs/preset-sheets-core/locales/id-ID';
import { UniverSheetsSortPreset } from '@univerjs/preset-sheets-sort'; import b from '@univerjs/preset-sheets-sort/locales/id-ID';
import { UniverSheetsFilterPreset } from '@univerjs/preset-sheets-filter'; import c from '@univerjs/preset-sheets-filter/locales/id-ID';
import { UniverSheetsFindReplacePreset } from '@univerjs/preset-sheets-find-replace'; import d from '@univerjs/preset-sheets-find-replace/locales/id-ID';
import { UniverSheetsConditionalFormattingPreset } from '@univerjs/preset-sheets-conditional-formatting'; import e from '@univerjs/preset-sheets-conditional-formatting/locales/id-ID';
import { UniverSheetsDataValidationPreset } from '@univerjs/preset-sheets-data-validation'; import f from '@univerjs/preset-sheets-data-validation/locales/id-ID';
import { UniverSheetsDrawingPreset } from '@univerjs/preset-sheets-drawing'; import g from '@univerjs/preset-sheets-drawing/locales/id-ID';
import { UniverSheetsHyperLinkPreset } from '@univerjs/preset-sheets-hyper-link'; import i from '@univerjs/preset-sheets-hyper-link/locales/id-ID';
import { Chart, registerables } from 'chart.js';
import * as L from './icons.js';
import { h, icon, toast, form, esc, fileFlow } from './ui.js';
import { toXlsx, fromXlsx, parseCsv, csvSnap, lost } from './xlsx-io.js';
Chart.register(...registerables);
let loading = true, flow;
const { univerAPI } = createUniver({ locale: LocaleType.ID_ID, locales: { [LocaleType.ID_ID]: mergeLocales(a, b, c, d, e, f, g, i) }, theme: defaultTheme,
  presets: [UniverSheetsCorePreset({ container: 'grid' }), UniverSheetsSortPreset(), UniverSheetsFilterPreset(), UniverSheetsFindReplacePreset(), UniverSheetsConditionalFormattingPreset(), UniverSheetsDataValidationPreset(), UniverSheetsDrawingPreset(), UniverSheetsHyperLinkPreset()] });
const book = () => univerAPI.getActiveWorkbook();
const blank = () => ({ id: 'buku', name: 'Buku', sheetOrder: ['l1'], styles: {}, sheets: { l1: { id: 'l1', name: 'Lembar1', rowCount: 1000, columnCount: 26, cellData: {} } } });

const bar = document.querySelector('#bar'), T = (ic, l, t, fn, k) => h('button', { type: 'button', title: l, class: k, onclick: fn }, icon(ic), t);
bar.append(h('span', { class: 'mark', text: 'Lembar' }), h('span', { class: 'right' }, T(L.ChartColumn, 'Buat grafik dari sel terpilih', 'Grafik', chart), T(L.FileDown, 'Ekspor PDF lembar ini', 'PDF', () => flow.run('pdf')), T(L.Printer, 'Cetak (Ctrl+P)', 'Cetak', () => flow.run('print')), T(L.Save, 'Simpan (Ctrl+S)', 'Simpan', () => flow.run('save'), 'main')));

const COLORS = ['#b8322b', '#2d4a8a', '#d99a2b', '#3d7f71', '#7a4d86', '#6b7488'];
async function chart() {
  const r = book().getActiveSheet()?.getActiveRange(); const v = r?.getValues() || [];
  if (v.length < 2 || !v[0].length || (v[0].length < 2 && v.length < 3)) return toast('Pilih dulu tabelnya, termasuk judul kolom, lalu klik Grafik');
  const isN = x => x !== '' && x != null && !isNaN(x), labelCol = v[0].length > 1 && v.slice(1).some(x => !isN(x[0])) || v[0].length > 1 && !isN(v[0][0]) && !v[0].slice(1).every(isN), head = v[0].slice(labelCol ? 1 : 0).some(x => x != null && !isN(x)), body = head ? v.slice(1) : v, from = labelCol ? 1 : 0;
  if (!body.some(x => x.slice(from).some(isN))) return toast('Bagian yang dipilih tidak berisi angka');
  const o = await form('Buat grafik', [{ name: 'type', label: 'Jenis', options: [['bar', 'Batang'], ['line', 'Garis'], ['pie', 'Lingkaran']], value: 'bar' }, { name: 'title', label: 'Judul', value: '' }], 'Buat'); if (!o) return;
  const disp = r.getDisplayValues(), labels = body.map((x, n) => labelCol ? disp[n + (head ? 1 : 0)][0] : n + 1), pie = o.type === 'pie';
  const sets = v[0].slice(from).map((_, k) => ({ label: head ? String(v[0][k + from] ?? '') : `Data ${k + 1}`, data: body.map(x => isN(x[k + from]) ? +x[k + from] : null), backgroundColor: pie ? labels.map((_, n) => COLORS[n % 6]) : COLORS[k % 6], borderColor: pie ? '#fff' : COLORS[k % 6], borderWidth: 2 })).filter(s => s.data.some(x => x != null)).slice(0, pie ? 1 : 12);
  const cv = h('canvas', { width: 1040, height: 640 }), ch = new Chart(cv, { type: o.type, data: { labels, datasets: sets }, plugins: [{ id: 'bg', beforeDraw: c => { c.ctx.save(); c.ctx.fillStyle = '#fff'; c.ctx.fillRect(0, 0, c.width, c.height); c.ctx.restore(); } }], options: { responsive: false, animation: false, devicePixelRatio: 1, locale: 'id-ID', font: { size: 22 }, layout: { padding: 20 }, plugins: { title: { display: !!o.title, text: o.title, font: { size: 28 } }, legend: { display: pie || sets.length > 1, labels: { font: { size: 20 } } } }, scales: pie ? {} : { x: { grid: { display: false }, ticks: { font: { size: 20 } } }, y: { beginAtZero: true, ticks: { font: { size: 20 } } } } } });
  const src = cv.toDataURL('image/png'); ch.destroy(); const s = book().getActiveSheet(); await putImage(s, { src, col: Math.max(r.getLastColumn(), s.getDataRange().getLastColumn()) + 1, row: r.getRow(), width: 520, height: 320 }); toast('Grafik ditambahkan sebagai gambar. Buat ulang jika datanya berubah.');
}
async function putImage(s, m) {
  const col = Math.floor(m.col), row = Math.floor(m.row), cw = s.getColumnWidth(col), rh = s.getRowHeight(row);
  const im = await s.newOverGridImage().setSource(m.src, univerAPI.Enum.ImageSourceType.BASE64).setColumn(col).setRow(row).setColumnOffset(Math.round((m.col - col) * cw)).setRowOffset(Math.round((m.row - row) * rh)).setWidth(Math.round(m.width)).setHeight(Math.round(m.height)).buildAsync(); s.insertImages([im]);
}
function imagesOf(snap) {
  const r = (snap.resources || []).find(x => x.name === 'SHEET_DRAWING_PLUGIN'), out = {}; let j = {}; try { j = JSON.parse(r?.data || '{}'); } catch {}
  for (const [id, s] of Object.entries(j)) { const sh = snap.sheets[id]; if (!sh) continue; const cw = c => sh.columnData?.[c]?.w ?? sh.defaultColumnWidth ?? 88, rh = c => sh.rowData?.[c]?.h ?? sh.defaultRowHeight ?? 24;
    out[id] = (s.order || Object.keys(s.data || {})).map(k => s.data[k]).filter(x => x?.source && x.transform && (x.axisAlignSheetTransform || x.sheetTransform)).map(x => { const p = (x.axisAlignSheetTransform || x.sheetTransform).from; return { src: x.source, col: p.column + p.columnOffset / cw(p.column), row: p.row + p.rowOffset / rh(p.row), width: x.transform.width, height: x.transform.height }; }); }
  return out;
}
const snapNow = () => { // rumus hasil salin-tarik disimpan sebagai rujukan; uraikan jadi rumus penuh
  const s = book().save(); for (const sh of book().getSheets()) { const d = s.sheets[sh.getSheetId()]; if (!d) continue; for (const [r, row] of Object.entries(d.cellData || {})) for (const [k, x] of Object.entries(row || {})) if (x?.si && !x.f) { const t = sh.getRange(+r, +k).getFormula(); if (t) x.f = t; } } return s;
};
const enc = s => new TextEncoder().encode(s), native = () => ({ app: 'erprama-lembar', v: 1, book: book().save() });
async function settle() { await book().endEditingAsync?.(true); await new Promise(r => setTimeout(r, 60)); }
async function serialize(ext) {
  await settle(); if (ext === 'lembar') return enc(JSON.stringify(native()));
  if (ext === 'csv') { const rg = book().getActiveSheet().getDataRange(), raw = rg.getValues(), fm = rg.getNumberFormats(), rows = rg.getDisplayValues().map((r, i) => r.map((v, j) => typeof raw[i][j] === 'number' && !/[ymdhs]|0{5,}/i.test(String(fm[i][j] || '').replace(/"[^"]*"|\[[^\]]*\]|general/gi, '')) ? raw[i][j] : v)), q = v => { v = String(v ?? ''); return /[";\n\r,]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }; return enc('\uFEFF' + rows.map(r => r.map(q).join(',')).join('\r\n')); }
  const s = snapNow(); return toXlsx(s, imagesOf(s));
}
function lossy() { const s = book().save(); return { xlsx: lost(s), csv: ['format sel dan rumus (hanya nilainya)', ...(s.sheetOrder.length > 1 ? ['lembar selain yang sedang dibuka'] : [])] }; }
const BST = { 1: '1px solid', 2: '1px dotted', 3: '1px dotted', 4: '1px dashed', 7: '3px double', 8: '2px solid', 13: '3px solid' };
async function pdf() {
  await settle(); const s = snapNow(), ws = book().getActiveSheet(), sh = s.sheets[ws.getSheetId()], pics = imagesOf(s)[sh.id] || [], data = sh.cellData || {};
  const cw = k => sh.columnData?.[k]?.hd ? 0 : sh.columnData?.[k]?.w ?? sh.defaultColumnWidth ?? 88, rh = k => sh.rowData?.[k]?.hd ? 0 : sh.rowData?.[k]?.h ?? sh.defaultRowHeight ?? 24;
  let R = -1, C = -1; for (const [r, row] of Object.entries(data)) for (const [k, x] of Object.entries(row || {})) if (x && (x.v != null && x.v !== '' || x.f || x.p || x.s)) { R = Math.max(R, +r); C = Math.max(C, +k); }
  for (const m of sh.mergeData || []) if (m.startRow <= R && m.startColumn <= C) { R = Math.max(R, m.endRow); C = Math.max(C, m.endColumn); }
  const reach = (p, sz, f) => { let n = Math.floor(p), t = sz + (p - n) * f(n); while (t > 0 && n < 5000) t -= Math.max(1, f(n++)); return n - 1; }; for (const p of pics) { R = Math.max(R, reach(p.row, p.height, rh)); C = Math.max(C, reach(p.col, p.width, cw)); }
  if (R < 0) return null; const disp = ws.getRange(0, 0, R + 1, C + 1).getDisplayValues(), hide = new Set(), span = {};
  for (const m of sh.mergeData || []) { span[m.startRow + ',' + m.startColumn] = m; for (let r = m.startRow; r <= m.endRow; r++) for (let k = m.startColumn; k <= m.endColumn; k++) if (r !== m.startRow || k !== m.startColumn) hide.add(r + ',' + k); }
  // Warna format bersyarat dihitung mesin tampilan, bukan disimpan di sel.
  const live = ws.getSheet(), cfOf = (r, k) => { const q = live.getCell(r, k)?.s; if (!q || typeof q !== 'object') return {}; return Object.fromEntries(Object.entries(q).filter(([n, v]) => ['bg', 'cl', 'bl', 'it', 'ul', 'st'].includes(n) && v != null)); };
  let W = 0; for (let k = 0; k <= C; k++) W += cw(k); const land = W > 680, avail = land ? 1010 : 690, z = Math.min(1, avail / W), filtered = new Set((() => { try { return JSON.parse(s.resources.find(x => x.name === 'SHEET_FILTER_PLUGIN').data)[sh.id].cachedFilteredOut || []; } catch { return []; } })());
  let html = `<colgroup>${Array.from({ length: C + 1 }, (_, k) => cw(k) ? `<col style="width:${cw(k)}px">` : '').join('')}</colgroup>`;
  for (let r = 0; r <= R; r++) { if (!rh(r) || filtered.has(r)) continue; html += `<tr style="height:${rh(r)}px">`; for (let k = 0; k <= C; k++) { if (!cw(k) || hide.has(r + ',' + k)) continue; const x = data[r]?.[k] || {}, st = { ...((typeof x.s === 'string' ? s.styles[x.s] : x.s) || {}), ...cfOf(r, k) }, m = span[r + ',' + k], css = [`font:${st.it ? 'italic ' : ''}${st.bl ? 'bold ' : ''}${st.fs || 11}pt ${esc((st.ff || 'Arial').replace(/[;:"'{}]/g, ''))},Arial,sans-serif`, `text-align:${{ 1: 'left', 2: 'center', 3: 'right', 4: 'justify' }[st.ht] || (x.t === 2 ? 'right' : x.t === 3 ? 'center' : 'left')}`, `vertical-align:${{ 1: 'top', 2: 'middle' }[st.vt] || 'bottom'}`, `white-space:${st.tb === 3 ? 'pre-wrap' : 'pre'}`];
      const safe = q => /^(#[0-9a-f]{3,8}|rgba?\([\d., ]+\))$/i.test(q || '') ? q : null; if (safe(st.cl?.rgb)) css.push('color:' + st.cl.rgb); if (safe(st.bg?.rgb)) css.push('background:' + st.bg.rgb); if (st.ul?.s || st.st?.s) css.push(`text-decoration:${st.ul?.s ? 'underline ' : ''}${st.st?.s ? 'line-through' : ''}`); if (st.tb === 2) css.push('overflow:hidden'); for (const [q, n] of [['t', 'top'], ['b', 'bottom'], ['l', 'left'], ['r', 'right']]) if (st.bd?.[q]?.s) css.push(`border-${n}:${BST[st.bd[q].s] || '1px solid'} ${safe(st.bd[q].cl?.rgb) || '#000'}`);
      html += `<td style="${css.join(';')}"${m ? ` colspan="${m.endColumn - m.startColumn + 1}" rowspan="${m.endRow - m.startRow + 1}"` : ''}>${esc(disp[r]?.[k] ?? '')}</td>`; } html += '</tr>'; }
  const off = (p, f) => { let t = 0; for (let n = 0; n < Math.floor(p); n++) t += f(n); return t + (p % 1) * f(Math.floor(p)); };
  const imgs = pics.map(p => `<img src="${esc(p.src)}" style="position:absolute;left:${off(p.col, cw)}px;top:${off(p.row, rh)}px;width:${p.width}px;height:${p.height}px">`).join('');
  return { html: `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data:;style-src 'unsafe-inline'"><title>${esc(sh.name)}</title><style>body{margin:0}main{zoom:${z.toFixed(4)};position:relative;width:${W}px}table{border-collapse:collapse;table-layout:fixed;width:${W}px}td{padding:1px 4px;box-sizing:border-box;border:1px solid ${sh.showGridlines === 0 ? 'transparent' : '#dcdfe6'}}tr{break-inside:avoid}</style></head><body><main><table>${html}</table>${imgs}</main></body></html>`, opts: { landscape: land, pageSize: 'A4', margins: { top: .5, bottom: .5, left: .5, right: .5 }, header: '', footer: `<div style="font:9px Arial;color:#555;width:100%;padding:0 .5in;display:flex;justify-content:space-between"><span>${esc(sh.name)}</span><span class="pageNumber"></span></div>` } };
}
flow = fileFlow({ snapshot: native, serialize, lossy, pdf });
const QUIET = /formula\.mutation\.(set-formula-calculation|set-array|set-feature|set-other|register|remove-other)|set-worksheet-active|set-selections|scroll|row-auto-height|activate|rich-text-editing|\.operation\./i;
univerAPI.addEvent(univerAPI.Event.CommandExecuted, ev => { if (!loading && ev.type === 2 && !QUIET.test(ev.id) && !ev.options?.onlyLocal && !/^doc\./.test(ev.id)) flow.mark(); });
(async () => {
  let foreign = false;
  try {
    const r = await window.ek.init(); document.title = r.name; let snap = blank(), images = {};
    if (r.ext === 'recovery') snap = r.data.book;
    else if (r.ext === 'xlsx') { const o = await fromXlsx(r.bytes); ({ snap, images } = o); foreign = !o.own; }
    else if (r.ext === 'lembar') { const o = JSON.parse(new TextDecoder().decode(r.bytes)); if (o.app !== 'erprama-lembar') throw new Error('Ini bukan berkas Lembar'); snap = o.book; }
    else if (r.ext === 'csv') snap = csvSnap(parseCsv(new TextDecoder().decode(r.bytes)));
    univerAPI.createWorkbook(snap);
    for (const [id, l] of Object.entries(images)) for (const m of l) await putImage(book().getSheetBySheetId(id), m);
    await window.ek.loaded({ foreign }); if (r.ext === 'recovery') flow.recovered();
  } catch (err) { console.error(err); return window.ek.loadFailed(err.message); }
  setTimeout(() => { loading = false; window.__ek = { univerAPI, book, serialize, snapNow, imagesOf, pdf, flow, putImage, chart, fromXlsx, ready: true }; }, 1200);
})();
