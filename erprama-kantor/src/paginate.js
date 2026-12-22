// Pembagi halaman: ukur tinggi isi, lalu sisipkan jarak di tempat halaman berganti.
import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
const key = new PluginKey('halaman');
export const GAP = 22;

function spacer(kind, height) {
  return () => {
    let e;
    if (kind === 'row') { e = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 99; td.style.height = height + 'px'; e.append(td); }
    else { e = document.createElement(kind === 'line' ? 'span' : 'div'); e.style.height = height + 'px'; }
    e.className = 'jeda jeda-' + kind; e.contentEditable = 'false'; return e;
  };
}
export function paginator({ geometry, zoom, onPages }) {
  let timer = 0, view = null, last = '';
  function measure() {
    const g = geometry(), z = zoom(), P = g.contentHeight, breaks = [];
    const origin = view.dom.getBoundingClientRect().top + g.top * z;
    const box = el => { const r = el.getBoundingClientRect(); return { top: (r.top - origin) / z, bottom: (r.bottom - origin) / z }; };
    let start = 0, pages = 1, forced = false;
    const cut = (pos, at, kind, fill) => { const rest = Math.max(0, start + P - at); breaks.push({ pos, kind, height: Math.max(0, rest) + g.bottom + GAP + g.top }); start = at; pages++; };
    const visit = (node, pos) => {
      const el = view.nodeDOM(pos); if (!el || el.nodeType !== 1) return;
      const b = box(el), name = node.type.name;
      if (forced) { cut(pos, b.top, 'block'); forced = false; }
      if (name === 'pageBreak') { if (b.bottom > start + P + 0.5) cut(pos, b.top, 'block'); forced = true; return; }
      if (b.bottom <= start + P + 0.5) return;
      if (/List$|^listItem$|^blockquote$/.test(name)) { node.forEach((c, off) => visit(c, pos + 1 + off)); return; }
      if (name === 'table') { node.forEach((r, off) => { const p = pos + 1 + off, re = view.nodeDOM(p); if (!re) return; const rb = box(re); if (rb.bottom > start + P + 0.5 && rb.top > start + 0.5) cut(p, rb.top, 'row'); }); return; }
      if (node.isTextblock && node.content.size) {
        let guard = 0;
        while (b.bottom > start + P + 0.5 && guard++ < 500) {
          let lo = pos + 1, hi = pos + 1 + node.content.size;
          const over = p => (view.coordsAtPos(p, 1).bottom - origin) / z > start + P + 0.5;
          if (!over(hi)) break;
          while (lo < hi) { const m = (lo + hi) >> 1; over(m) ? hi = m : lo = m + 1; }
          const top = (view.coordsAtPos(lo, 1).top - origin) / z;
          if (lo <= pos + 1 || top <= b.top + 1) { if (b.top <= start + 0.5) break; cut(pos, b.top, 'block'); }
          else { if (top <= start + 0.5) break; cut(lo, top, 'line'); }
        }
        return;
      }
      if (b.top > start + 0.5) cut(pos, b.top, 'block');
    };
    view.state.doc.forEach((n, off) => visit(n, off));
    return { breaks, pages };
  }
  const set = (deco) => view.dispatch(view.state.tr.setMeta(key, deco).setMeta('addToHistory', false));
  function layout() {
    timer = 0; if (!view || view.isDestroyed) return;
    if (view.composing) return schedule();
    const sc = document.getElementById('stage'), y = sc?.scrollTop;
    set(DecorationSet.empty);
    const { breaks, pages } = measure();
    const deco = DecorationSet.create(view.state.doc, breaks.map(b => Decoration.widget(b.pos, spacer(b.kind, b.height), { side: -1, key: `${b.kind}${b.height.toFixed(1)}`, ignoreSelection: true })));
    set(deco); if (sc && sc.scrollTop !== y) sc.scrollTop = y;
    const sig = pages + JSON.stringify(geometry()); if (sig !== last) { last = sig; onPages(pages); }
  }
  function schedule(ms = 120) { clearTimeout(timer); timer = setTimeout(layout, ms); }
  const ext = Extension.create({ name: 'halaman', addProseMirrorPlugins() {
    return [new Plugin({
      key,
      state: { init: () => DecorationSet.empty, apply: (tr, old) => tr.getMeta(key) || (tr.docChanged ? old.map(tr.mapping, tr.doc) : old) },
      props: { decorations: s => key.getState(s) },
      view: v => { view = v; schedule(0); return { update: (v2, prev) => { if (!prev.doc.eq(v2.state.doc)) schedule(); }, destroy: () => clearTimeout(timer) }; }
    })];
  } });
  return { ext, schedule, layoutNow: () => { clearTimeout(timer); layout(); } };
}
