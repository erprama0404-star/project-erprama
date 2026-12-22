import { h, icon } from './ui.js'; import * as L from './icons.js';
const ek = window.ek, IC = { doc: L.FileText, sheet: L.Sheet };
const when = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
document.querySelector('.make').append(...[[L.FileText, 'Naskah baru', 'Surat, laporan, makalah', () => ek.new('doc')], [L.Sheet, 'Lembar baru', 'Tabel, rumus, anggaran', () => ek.new('sheet')], [L.FolderOpen, 'Buka berkas', '.docx, .xlsx, .csv, .txt', () => ek.openDialog()]].map(([i, a, b, f]) => h('button', { type: 'button', onclick: f }, icon(i), h('b', { text: a }), h('span', { text: b }))));
async function draw() {
  const d = await ek.homeData(), row = (r, sub, open, drop, label) => h('li', {}, h('button', { class: 'open', type: 'button', disabled: r.exists === false, onclick: open }, icon(IC[r.kind] || L.File), h('b', { text: r.name }), h('small', { text: sub }), h('time', { text: when(r.at) })), h('button', { class: 'x', type: 'button', 'aria-label': `${label} ${r.name}`, title: label, onclick: async () => { await drop(); draw(); } }, icon(L.X)));
  const rec = document.querySelector('#rec'); rec.hidden = !d.recovery.length;
  rec.querySelector('ul').replaceChildren(...d.recovery.map(r => row(r, 'Cadangan otomatis, klik untuk memulihkan', () => ek.recover(r.id), () => ek.discardRecovery(r.id), 'Buang cadangan')));
  document.querySelector('#recent').replaceChildren(...(d.recents.length ? d.recents.map(r => row(r, r.exists ? r.dir : 'Berkas sudah dipindah atau dihapus', () => ek.openRecent(r.path), () => ek.forgetRecent(r.path), 'Hapus dari daftar')) : [h('li', { class: 'none', text: 'Berkas yang Anda buka atau simpan akan muncul di sini.' })]));
}
ek.onHomeRefresh(draw); draw();
