import { Editor } from '@tiptap/core';
import { TextSelection } from '@tiptap/pm/state';
import * as L from './icons.js';
import { h, icon, toast, form, esc, toDataUrl, fileFlow } from './ui.js';
import { extensions } from './schema.js';
import { paginator, GAP } from './paginate.js';
import { Find, findAll } from './find.js';
import { defaultPage, pageGeometry, SIZES } from './page.js';
import { toDocx } from './docx-out.js';
import { fromDocx } from './docx-in.js';
import contentCss from './content.css';

let page = defaultPage(), zoom = 1, loading = true, flow;
const $ = s => document.querySelector(s);
const paper = $('#paper'), sheets = $('#sheets'), stage = $('#stage');
const pg = paginator({ geometry: () => pageGeometry(page), zoom: () => zoom, onPages: drawPages });
const editor = new Editor({
  element: $('#editor'), extensions: [...extensions, Find, pg.ext],
  editorProps: {
    attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Isi naskah', spellcheck: 'false' },
    handlePaste: (v, e) => imageFiles(e.clipboardData), handleDrop: (v, e) => imageFiles(e.dataTransfer)
  },
  onUpdate: () => { if (!loading) flow.mark(); stats(); }, onTransaction: () => queueMicrotask(sync)
});
function imageFiles(dt) { const f = [...(dt?.files || [])].filter(x => /^image\/(png|jpeg|gif|bmp|webp)$/.test(x.type)); if (!f.length) return false; f.forEach(insertImage); return true; }
async function insertImage(f) {
  let src = await toDataUrl(f); const im = await natural(src); if (!im) return toast('Gambar tidak bisa dibaca');
  const g = pageGeometry(page); let w = Math.min(im.w, g.contentWidth); if (w * im.h / im.w > g.contentHeight * .9) w = g.contentHeight * .9 * im.w / im.h;
  if (/webp/.test(f.type)) { const c = h('canvas'); c.width = im.w; c.height = im.h; c.getContext('2d').drawImage(im.el, 0, 0); src = c.toDataURL('image/png'); }
  editor.chain().focus().setImage({ src, width: Math.round(w), alt: f.name }).run();
}
const natural = src => new Promise(r => { const i = new Image(); i.onload = () => r({ w: i.naturalWidth, h: i.naturalHeight, el: i }); i.onerror = () => r(null); i.src = src; });

function drawPages(n = sheets.childElementCount || 1) {
  const g = pageGeometry(page), H = g.height;
  paper.style.width = g.width + 'px'; paper.style.height = n * H + (n - 1) * GAP + 'px';
  editor.view.dom.style.padding = `${g.top}px ${g.right}px ${g.bottom}px ${g.left}px`;
  sheets.replaceChildren(...Array.from({ length: n }, (_, i) => h('div', { class: 'sheet', style: `top:${i * (H + GAP)}px;height:${H}px` },
    h('div', { class: 'hf', style: `top:${Math.max(8, g.top / 2 - 8)}px;left:${g.left}px;right:${g.right}px` }, h('span', { text: page.header })),
    h('div', { class: 'hf', style: `bottom:${Math.max(8, g.bottom / 2 - 8)}px;left:${g.left}px;right:${g.right}px` }, h('span', { text: page.footer }), h('span', { text: page.pageNumber ? i + 1 : '' })))));
  $('#pages').textContent = `${n} halaman`;
}
function setZoom(z) { zoom = Math.max(.5, Math.min(2, z)); paper.style.zoom = zoom; $('#zoom').value = Math.round(zoom * 100); $('#zoomv').textContent = Math.round(zoom * 100) + '%'; }
function stats() { const t = editor.state.doc.textBetween(0, editor.state.doc.content.size, ' ', ' ').trim(); $('#words').textContent = `${(t ? t.split(/\s+/).length : 0).toLocaleString('id-ID')} kata`; $('#chars').textContent = `${t.length.toLocaleString('id-ID')} karakter`; }

// Pita alat
const watch = [];
const run = f => () => { f(editor.chain().focus()).run(); };
const B = (ic, label, fn, on, text) => { const b = h('button', { type: 'button', title: label, 'aria-label': label, onclick: fn, onmousedown: e => e.preventDefault() }, icon(ic), text ? h('span', { text }) : null); if (on) watch.push(() => b.setAttribute('aria-pressed', !!on())); return b; };
const sep = () => h('span', { class: 'sep' });
const act = (n, a) => () => editor.isActive(n, a);
const Sel = (label, opts, fn, val) => { const s = h('select', { title: label, 'aria-label': label, onchange: () => { fn(s.value); } }); for (const [v, l] of opts) s.append(h('option', { value: v, text: l })); if (val) watch.push(() => { const v = String(val() ?? ''); if (![...s.options].some(o => o.value === v)) s.append(h('option', { value: v, text: v })); s.value = v; }); return s; };
const Col = (ic, label, fn, val, def) => { const i = h('input', { type: 'color', value: def, 'aria-label': label, oninput: () => fn(i.value) }), w = h('span', { class: 'color', title: label }, icon(ic), i); watch.push(() => { const c = val() || def; w.style.setProperty('--c', c); if (/^#[0-9a-f]{6}$/i.test(c) && document.activeElement !== i) i.value = c; }); return w; };
const FONTS = ['Arial', 'Calibri', 'Cambria', 'Comic Sans MS', 'Consolas', 'Courier New', 'Georgia', 'Segoe UI', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana'];
const ts = () => editor.getAttributes('textStyle');
const para = () => editor.isActive('heading') ? editor.getAttributes('heading') : editor.getAttributes('paragraph');
const hSize = () => ({ 1: '20', 2: '16', 3: '13' }[editor.isActive('heading') && editor.getAttributes('heading').level] || '11');
const list = (t) => run(c => t === 'b' ? c.toggleBulletList() : c.toggleOrderedList());
const indent = d => () => { if (editor.isActive('listItem')) d > 0 ? editor.chain().focus().sinkListItem('listItem').run() : editor.chain().focus().liftListItem('listItem').run(); else editor.chain().focus().shiftIndent(d).run(); };
const tableOnly = b => { watch.push(() => { b.disabled = !editor.isActive('table'); }); return b; };
const picker = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/gif,image/bmp,image/webp', multiple: true, hidden: true, onchange: () => { [...picker.files].forEach(insertImage); picker.value = ''; } });
const imgWidth = f => () => { const g = pageGeometry(page); editor.chain().focus().updateAttributes('image', { width: Math.round(g.contentWidth * f) }).run(); };
const imgOnly = b => { watch.push(() => { b.hidden = !editor.isActive('image'); }); return b; };

async function pageDialog() {
  const r = await form('Atur halaman', [
    { name: 'size', label: 'Ukuran kertas', options: Object.keys(SIZES).map(k => [k, `${k} (${SIZES[k].join(' × ')} mm)`]), value: page.size },
    { name: 'landscape', label: 'Arah kertas', options: [['', 'Tegak'], ['1', 'Mendatar']], value: page.landscape ? '1' : '' },
    ...[['top', 'atas'], ['bottom', 'bawah'], ['left', 'kiri'], ['right', 'kanan']].map(([k, l]) => ({ name: k, label: `Margin ${l} (cm)`, type: 'number', min: 0, max: 6, step: 'any', value: page[k], required: true }))
  ]);
  if (r) setPage({ size: r.size, landscape: !!r.landscape, top: +r.top, bottom: +r.bottom, left: +r.left, right: +r.right });
}
async function hfDialog() {
  const r = await form('Kepala dan kaki halaman', [{ name: 'header', label: 'Teks atas', value: page.header }, { name: 'footer', label: 'Teks bawah', value: page.footer }, { name: 'pageNumber', label: 'Nomor halaman', type: 'checkbox', value: page.pageNumber }]);
  if (r) setPage(r);
}
function setPage(p) { Object.assign(page, p); drawPages(); pg.schedule(0); if (!loading) flow.mark(); sync(); }
async function linkDialog() {
  const cur = editor.getAttributes('link').href || '', empty = editor.state.selection.empty && !cur;
  const r = await form('Tautan', [...(empty ? [{ name: 'text', label: 'Teks', required: true }] : []), { name: 'href', label: 'Alamat', value: cur, placeholder: 'https://…' }]); if (!r) return;
  let u = r.href.trim(); if (!u) { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return; }
  if (!/^(https?|mailto):/i.test(u)) u = /^[^\s/]+@[^\s/]+$/.test(u) ? 'mailto:' + u : 'https://' + u;
  if (empty) editor.chain().focus().insertContent({ type: 'text', text: r.text, marks: [{ type: 'link', attrs: { href: u } }] }).run();
  else editor.chain().focus().extendMarkRange('link').setLink({ href: u }).run();
}
async function tableDialog() { const r = await form('Sisipkan tabel', [{ name: 'rows', label: 'Baris', type: 'number', min: 1, max: 200, value: 3, required: true }, { name: 'cols', label: 'Kolom', type: 'number', min: 1, max: 20, value: 3, required: true }, { name: 'head', label: 'Baris judul', type: 'checkbox', value: true }], 'Sisipkan'); if (r) editor.chain().focus().insertTable({ rows: +r.rows, cols: +r.cols, withHeaderRow: r.head }).run(); }
async function spaceDialog() { const a = para(); const r = await form('Jarak paragraf', [{ name: 'b', label: 'Sebelum (pt)', type: 'number', min: 0, max: 200, value: a.spaceBefore ?? 0 }, { name: 'a', label: 'Sesudah (pt)', type: 'number', min: 0, max: 200, value: a.spaceAfter ?? 8 }, { name: 'f', label: 'Baris pertama menjorok', type: 'checkbox', value: a.firstLine }]); if (r) editor.chain().focus().setPara({ spaceBefore: +r.b || 0, spaceAfter: +r.a || 0, firstLine: r.f }).run(); }

const TABS = {
  Beranda: [
    B(L.Undo2, 'Urungkan (Ctrl+Z)', run(c => c.undo())), B(L.Redo2, 'Ulangi (Ctrl+Y)', run(c => c.redo())), sep(),
    Sel('Gaya', [['p', 'Teks biasa'], ['1', 'Judul 1'], ['2', 'Judul 2'], ['3', 'Judul 3'], ['q', 'Kutipan'], ['c', 'Kode']], v => { const c = editor.chain().focus(); (v === 'p' ? c.clearNodes() : v === 'q' ? c.clearNodes().setBlockquote() : v === 'c' ? c.clearNodes().setCodeBlock() : c.clearNodes().setHeading({ level: +v })).run(); }, () => editor.isActive('heading') ? editor.getAttributes('heading').level : editor.isActive('blockquote') ? 'q' : editor.isActive('codeBlock') ? 'c' : 'p'),
    Sel('Jenis huruf', FONTS.map(f => [f, f]), v => editor.chain().focus().setFontFamily(v).run(), () => (ts().fontFamily || 'Arial').split(',')[0].replace(/["']/g, '')),
    Sel('Ukuran huruf', [8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72].map(n => [n, n]), v => editor.chain().focus().setFontSize(v + 'pt').run(), () => ts().fontSize ? String(+(/px$/.test(ts().fontSize) ? parseFloat(ts().fontSize) * .75 : parseFloat(ts().fontSize)).toFixed(1)) : hSize()), sep(),
    B(L.Bold, 'Tebal (Ctrl+B)', run(c => c.toggleBold()), act('bold')), B(L.Italic, 'Miring (Ctrl+I)', run(c => c.toggleItalic()), act('italic')), B(L.Underline, 'Garis bawah (Ctrl+U)', run(c => c.toggleUnderline()), act('underline')), B(L.Strikethrough, 'Coret', run(c => c.toggleStrike()), act('strike')),
    B(L.Subscript, 'Subskrip', run(c => c.toggleSubscript()), act('subscript')), B(L.Superscript, 'Superskrip', run(c => c.toggleSuperscript()), act('superscript')),
    Col(L.Baseline, 'Warna huruf', v => editor.chain().setColor(v).run(), () => ts().color, '#111111'), Col(L.Highlighter, 'Warna stabilo', v => editor.chain().setHighlight({ color: v }).run(), () => editor.getAttributes('highlight').color, '#ffef7a'),
    B(L.RemoveFormatting, 'Hapus format', run(c => c.unsetAllMarks())), sep(),
    ...[['left', L.AlignLeft, 'Rata kiri'], ['center', L.AlignCenter, 'Rata tengah'], ['right', L.AlignRight, 'Rata kanan'], ['justify', L.AlignJustify, 'Rata kiri-kanan']].map(([a, i, l]) => B(i, l, run(c => c.setTextAlign(a)), () => editor.isActive({ textAlign: a }) || (a === 'left' && !para().textAlign))), sep(),
    B(L.List, 'Daftar butir', list('b'), act('bulletList')), B(L.ListOrdered, 'Daftar nomor', list('n'), act('orderedList')), B(L.IndentDecrease, 'Kurangi inden', indent(-1)), B(L.IndentIncrease, 'Tambah inden', indent(1)),
    Sel('Jarak baris', [['1', '1,0'], ['', '1,15'], ['1.5', '1,5'], ['2', '2,0'], ['2.5', '2,5'], ['3', '3,0']], v => editor.chain().focus().setPara({ lineHeight: v ? +v : null }).run(), () => para().lineHeight ?? ''),
    B(L.Search, 'Cari dan ganti (Ctrl+F)', () => openFind())
  ],
  Sisipkan: [
    B(L.Table, 'Sisipkan tabel', tableDialog, null, 'Tabel'), B(L.Image, 'Sisipkan gambar', () => picker.click(), null, 'Gambar'), B(L.Link, 'Sisipkan tautan (Ctrl+K)', linkDialog, act('link'), 'Tautan'), B(L.Minus, 'Garis mendatar', run(c => c.setHorizontalRule()), null, 'Garis'), B(L.SeparatorHorizontal, 'Halaman baru (Ctrl+Enter)', run(c => c.insertPageBreak()), null, 'Ganti halaman'), B(L.Calendar, 'Tanggal hari ini', run(c => c.insertContent(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))), null, 'Tanggal'), B(L.PanelTop, 'Kepala, kaki, dan nomor halaman', hfDialog, null, 'Kepala & kaki'), picker,
    ...[['25%', .25], ['50%', .5], ['75%', .75], ['100%', 1]].map(([l, f]) => imgOnly(h('button', { type: 'button', title: `Lebar gambar ${l}`, text: `Gambar ${l}`, onclick: imgWidth(f) })))
  ],
  Tabel: [
    B(L.Table, 'Tabel baru', tableDialog, null, 'Baru'), sep(),
    ...[[L.BetweenHorizontalStart, 'Baris di bawah', 'addRowAfter', '+ Baris'], [L.BetweenVerticalStart, 'Kolom di kanan', 'addColumnAfter', '+ Kolom'], [L.Rows3, 'Hapus baris', 'deleteRow', 'Hapus baris'], [L.Columns3, 'Hapus kolom', 'deleteColumn', 'Hapus kolom'], [L.TableCellsMerge, 'Gabung sel terpilih', 'mergeCells', 'Gabung'], [L.TableCellsSplit, 'Pisah sel', 'splitCell', 'Pisah'], [L.PanelTop, 'Jadikan baris judul', 'toggleHeaderRow', 'Baris judul'], [L.Trash2, 'Hapus tabel', 'deleteTable', 'Hapus tabel']].map(([i, l, c, t]) => tableOnly(B(i, l, run(x => x[c]()), null, t))),
    Col(L.PaintBucket, 'Warna sel', v => editor.chain().setCellAttribute('background', v).run(), () => editor.getAttributes('tableCell').background || editor.getAttributes('tableHeader').background, '#ffffff')
  ],
  'Tata letak': [
    B(L.File, 'Ukuran kertas dan margin', pageDialog, null, 'Atur halaman'), B(L.RectangleVertical, 'Kertas tegak', () => setPage({ landscape: false }), () => !page.landscape, 'Tegak'), B(L.RectangleHorizontal, 'Kertas mendatar', () => setPage({ landscape: true }), () => page.landscape, 'Mendatar'), B(L.PanelTop, 'Kepala, kaki, dan nomor halaman', hfDialog, null, 'Kepala & kaki'), B(L.AlignVerticalSpaceAround, 'Jarak paragraf', spaceDialog, null, 'Jarak paragraf')
  ]
};
const tabs = $('#tabs'), ribbons = $('#ribbons'), names = Object.keys(TABS);
function pick(n, focus) { [...ribbons.children].forEach((r, i) => { r.hidden = names[i] !== n; }); tabs.querySelectorAll('[role=tab]').forEach(t => { const on = t.textContent === n; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); }); }
names.forEach((n, i) => {
  tabs.append(h('button', { role: 'tab', type: 'button', id: 'tab' + i, 'aria-controls': 'rb' + i, text: n, onclick: () => pick(n), onkeydown: e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) pick(names[(i + d + names.length) % names.length], true); } }));
  ribbons.append(h('div', { class: 'ribbon', role: 'tabpanel', id: 'rb' + i, 'aria-labelledby': 'tab' + i }, ...TABS[n]));
});
tabs.append(h('span', { class: 'right' }, h('button', { type: 'button', title: 'Ekspor PDF', onclick: () => flow.run('pdf') }, icon(L.FileDown), 'PDF'), h('button', { type: 'button', title: 'Cetak (Ctrl+P)', onclick: () => flow.run('print') }, icon(L.Printer), 'Cetak'), h('button', { type: 'button', class: 'main', title: 'Simpan (Ctrl+S)', onclick: () => flow.run('save') }, icon(L.Save), 'Simpan')));
pick('Beranda');
let syncing = 0; function sync() { if (syncing) return; syncing = requestAnimationFrame(() => { syncing = 0; watch.forEach(f => f()); }); }

// Cari dan ganti
const fb = $('#find'), q = $('#fq'), rq = $('#fr'), mc = $('#fc'); let fi = 0;
const hits = () => findAll(editor.state.doc, q.value, mc.checked);
function showFind(scroll) { const a = hits(); fi = a.length ? (fi + a.length) % a.length : 0; editor.commands.setFind({ q: q.value, mc: mc.checked, i: fi }); $('#fn').textContent = q.value ? (a.length ? `${fi + 1} dari ${a.length}` : 'Tidak ada') : ''; if (scroll) document.querySelector('.hit.now')?.scrollIntoView({ block: 'center' }); }
function openFind() { fb.hidden = false; const { from, to } = editor.state.selection, t = editor.state.doc.textBetween(from, to, '\n'); if (t && !t.includes('\n') && t.length < 80) q.value = t; q.focus(); q.select(); showFind(); }
function closeFind() { fb.hidden = true; editor.commands.setFind({ q: '', i: 0 }); editor.commands.focus(); }
q.oninput = mc.onchange = () => { fi = 0; showFind(true); };
fb.onsubmit = e => e.preventDefault();
fb.onkeydown = e => { if (e.key === 'Escape') closeFind(); if (e.key === 'Enter' && e.target === q) { e.preventDefault(); fi += e.shiftKey ? -1 : 1; showFind(true); } };
$('#fnext').onclick = () => { fi++; showFind(true); }; $('#fprev').onclick = () => { fi--; showFind(true); }; $('#fx').onclick = closeFind;
const swap = (tr, m) => { const marks = tr.doc.resolve(m.from + 1).marks(); rq.value ? tr.replaceWith(m.from, m.to, editor.schema.text(rq.value, marks)) : tr.delete(m.from, m.to); };
$('#frep').onclick = () => { const m = hits()[fi]; if (!m) return; const tr = editor.state.tr; swap(tr, m); editor.view.dispatch(tr); showFind(true); };
$('#fall').onclick = () => { const a = hits(); if (!a.length) return; const tr = editor.state.tr; a.reverse().forEach(m => swap(tr, m)); editor.view.dispatch(tr); showFind(); toast(`${a.length} diganti`); };

document.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey)) return; const k = e.key.toLowerCase(); if (k === 'f' || k === 'h') { e.preventDefault(); openFind(); } if (k === 'k') { e.preventDefault(); linkDialog(); } });
stage.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); setZoom(zoom - Math.sign(e.deltaY) * .1); } }, { passive: false });
$('#zoom').oninput = e => setZoom(e.target.value / 100);
stage.addEventListener('mousedown', e => { if (e.target === stage || e.target === paper || e.target.closest?.('#sheets')) { e.preventDefault(); editor.commands.focus('end'); } });

// Berkas
const sizesOf = async json => { const s = {}; const walk = async n => { if (n.type === 'image' && !s[n.attrs.src]) s[n.attrs.src] = await natural(n.attrs.src); for (const c of n.content || []) await walk(c); }; await walk(json); return s; };
const native = () => ({ app: 'erprama-naskah', v: 1, page, doc: editor.getJSON() });
const enc = s => new TextEncoder().encode(s);
async function serialize(ext) {
  if (ext === 'naskah') return enc(JSON.stringify(native()));
  if (ext === 'txt') return enc(editor.getText({ blockSeparator: '\n' }).replace(/\n/g, '\r\n'));
  const j = editor.getJSON(); return toDocx(j, page, await sizesOf(j));
}
function lossy() {
  let rich = false; editor.state.doc.descendants(n => { if (n.marks.length || !['paragraph', 'text', 'hardBreak'].includes(n.type.name)) rich = true; return !rich; });
  return { txt: rich ? ['format huruf, tabel, dan gambar'] : [] };
}
function pdf() {
  const g = pageGeometry(page), mm = v => v / 96; // inci
  const css = contentCss + `html,body{margin:0;background:#fff}@page{size:${g.width / 96}in ${g.height / 96}in;margin:${mm(g.top)}in ${mm(g.right)}in ${mm(g.bottom)}in ${mm(g.left)}in}`;
  const hf = (l, r) => `<div style="font:9px Arial,sans-serif;color:#444;width:100%;padding:0 ${mm(g.right)}in 0 ${mm(g.left)}in;display:flex;justify-content:space-between"><span>${esc(l)}</span><span>${r}</span></div>`;
  return { html: `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data:;style-src 'unsafe-inline'"><title>${esc(document.title)}</title><style>${css}</style></head><body><div class="naskah-cetak">${editor.getHTML()}</div></body></html>`,
    opts: { pageSize: { width: g.width / 96, height: g.height / 96 }, margins: { top: mm(g.top), right: mm(g.right), bottom: mm(g.bottom), left: mm(g.left) }, header: page.header ? hf(page.header, '') : '', footer: page.footer || page.pageNumber ? hf(page.footer, page.pageNumber ? '<span class="pageNumber"></span>' : '') : '' } };
}
flow = fileFlow({ snapshot: native, serialize, lossy, pdf });
function load(json, p) { page = { ...defaultPage(), ...p }; editor.commands.setContent(json, { emitUpdate: false, errorOnInvalidContent: false }); }
(async () => {
  let foreign = false;
  try {
    const r = await window.ek.init(); document.title = r.name;
    if (r.ext === 'recovery') { load(r.data.doc, r.data.page); }
    else if (r.ext === 'docx') { const d = await fromDocx(r.bytes); load(d.json, d.page); foreign = !d.own; }
    else if (r.ext === 'naskah') { const d = JSON.parse(new TextDecoder().decode(r.bytes)); if (d.app !== 'erprama-naskah') throw new Error('Ini bukan berkas Naskah'); load(d.doc, d.page); }
    else if (r.ext === 'txt') { const t = new TextDecoder().decode(r.bytes).replace(/^\uFEFF/, '').split(/\r?\n/); load({ type: 'doc', content: t.map(x => ({ type: 'paragraph', attrs: { spaceAfter: 0 }, ...(x ? { content: [{ type: 'text', text: x }] } : {}) })) }); }
    // Riwayat urungkan dimulai setelah berkas terbuka.
    const { EditorState } = await import('@tiptap/pm/state');
    editor.view.updateState(EditorState.create({ doc: editor.state.doc, plugins: editor.state.plugins, selection: TextSelection.atStart(editor.state.doc) }));
    await window.ek.loaded({ foreign }); if (r.ext === 'recovery') flow.recovered();
  } catch (e) { console.error(e); return window.ek.loadFailed(e.message); }
  drawPages(1); setZoom(1); stats(); editor.commands.focus('start'); await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); pg.layoutNow(); loading = false; sync();
  window.__ek = { editor, pg, setPage, getPage: () => page, serialize, fromDocx, flow, pdf, ready: true };
})();
