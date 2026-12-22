// Potongan antarmuka bersama: ikon, tombol, dialog, simpan, dan pemulihan otomatis.
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'text') e.textContent = v;
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...kids.filter(k => k != null)); return e;
}
export function icon(def) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', class: 'i', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v);
  for (const [t, a] of def) { const c = document.createElementNS(ns, t); for (const [k, v] of Object.entries(a)) c.setAttribute(k, v); s.append(c); }
  return s;
}
export function toast(msg) { document.querySelector('.toast')?.remove(); const t = h('div', { class: 'toast', role: 'status', text: msg }); document.body.append(t); setTimeout(() => t.remove(), 3500); }
export function form(title, fields, ok = 'Terapkan') {
  return new Promise(res => {
    const inputs = {};
    const d = h('dialog', { 'aria-label': title });
    const f = h('form', { method: 'dialog' }, h('h2', { text: title }));
    for (const x of fields) {
      let i;
      if (x.options) { i = h('select'); for (const [v, l] of x.options) i.append(h('option', { value: v, text: l })); i.value = x.value; }
      else if (x.type === 'checkbox') { i = h('input', { type: 'checkbox' }); i.checked = !!x.value; }
      else i = h('input', { type: x.type || 'text', value: x.value ?? '', min: x.min, max: x.max, step: x.step, required: x.required, placeholder: x.placeholder });
      inputs[x.name] = i; f.append(h('label', { class: 'row' }, h('span', { text: x.label }), i));
    }
    f.append(h('div', { class: 'acts' }, h('button', { class: 'b', type: 'button', text: 'Batal', onclick: () => d.close() }), h('button', { class: 'b main', value: 'ok', text: ok })));
    d.append(f); document.body.append(d);
    d.addEventListener('close', () => { const good = d.returnValue === 'ok'; d.remove(); res(good ? Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.type === 'checkbox' ? i.checked : i.value])) : null); });
    d.showModal();
  });
}
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const toDataUrl = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(f); });

// Siklus berkas: dipakai Naskah dan Lembar.
export function fileFlow({ snapshot, serialize, lossy, pdf }) {
  let dirty = false, rev = 0, saving = false;
  const mark = () => { rev++; if (!dirty) { dirty = true; window.ek.dirty(true); } };
  async function save(as) {
    if (saving) return false; saving = true;
    try {
      const t = await window.ek.saveTarget({ as, lossy: lossy?.() });
      if (!t) return false;
      const at = rev, bytes = await serialize(t.ext), r = await window.ek.write(bytes);
      if (!r) return false;
      dirty = false; if (rev !== at) mark();
      toast(`Tersimpan: ${r.name}`); return true;
    } catch (e) { console.error(e); await window.ek.ask({ message: 'Gagal menyimpan', detail: e.message }); return false; }
    finally { saving = false; }
  }
  const run = async c => {
    if (c === 'save') return save(false);
    if (c === 'save-as') return save(true);
    if (c === 'save-close') { if (await save(false)) window.ek.closeNow(); return; }
    if (c === 'pdf' || c === 'print') { const p = await pdf(); if (!p) return toast('Belum ada isi untuk dicetak'); const r = await window.ek.pdf({ ...p, print: c === 'print' }); if (typeof r === 'string') toast('PDF tersimpan'); return r; }
  };
  window.ek.onCmd(run);
  let last = 0;
  setInterval(() => { if (dirty && rev !== last) { last = rev; Promise.resolve(snapshot()).then(s => window.ek.recoverySave(s)).catch(console.error); } }, 10000);
  return { mark, run, isDirty: () => dirty, recovered() { dirty = true; rev++; } };
}
