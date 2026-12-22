import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
const key = new PluginKey('cari');
export function findAll(doc, q, matchCase) {
  const out = []; if (!q) return out;
  const norm = s => matchCase ? s : s.toLowerCase(), needle = norm(q);
  doc.descendants((n, pos) => {
    if (!n.isTextblock) return;
    const t = norm(n.textBetween(0, n.content.size, '\uFFFC', '\uFFFC'));
    for (let i = t.indexOf(needle); i >= 0; i = t.indexOf(needle, i + needle.length)) out.push({ from: pos + 1 + i, to: pos + 1 + i + needle.length });
    return false;
  });
  return out;
}
export const Find = Extension.create({
  name: 'cari',
  addCommands() { return { setFind: s => ({ tr, dispatch }) => { dispatch?.(tr.setMeta(key, s).setMeta('addToHistory', false)); return true; } }; },
  addProseMirrorPlugins() {
    return [new Plugin({ key, state: { init: () => ({ q: '', i: 0 }), apply: (tr, o) => tr.getMeta(key) ?? o }, props: { decorations(s) { const st = key.getState(s); if (!st.q) return null; return DecorationSet.create(s.doc, findAll(s.doc, st.q, st.mc).map((m, i) => Decoration.inline(m.from, m.to, { class: i === st.i ? 'hit now' : 'hit' }))); } } })];
  }
});
