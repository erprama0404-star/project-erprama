import { Extension, Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { TextStyleKit } from '@tiptap/extension-text-style';
import TextAlign from '@tiptap/extension-text-align';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import Image from '@tiptap/extension-image';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Highlight from '@tiptap/extension-highlight';

const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
export const INDENT = 48;
// Kelipatan baris ala Word dihitung dari tinggi alami huruf (sekitar 1,15 x ukuran).
export const LINE = 1.15;
const ParaFormat = Extension.create({
  name: 'paraFormat',
  addGlobalAttributes() {
    return [{ types: ['paragraph', 'heading'], attributes: {
      lineHeight: { default: null, parseHTML: e => num(e.dataset.baris) ?? (/^[\d.]+$/.test(e.style.lineHeight) ? num(e.style.lineHeight) : null), renderHTML: a => a.lineHeight ? { 'data-baris': a.lineHeight, style: `line-height:${(a.lineHeight * LINE).toFixed(3)}` } : {} },
      indent: { default: 0, parseHTML: e => Math.min(10, Math.round((num(e.dataset.indent)) || 0)), renderHTML: a => a.indent ? { 'data-indent': a.indent, style: `margin-left:${a.indent * INDENT}px` } : {} },
      firstLine: { default: false, parseHTML: e => e.dataset.first === '1', renderHTML: a => a.firstLine ? { 'data-first': '1', style: `text-indent:${INDENT}px` } : {} },
      spaceBefore: { default: null, parseHTML: e => /pt$/.test(e.style.marginTop) ? num(e.style.marginTop) : null, renderHTML: a => a.spaceBefore != null ? { style: `margin-top:${a.spaceBefore}pt` } : {} },
      spaceAfter: { default: null, parseHTML: e => /pt$/.test(e.style.marginBottom) ? num(e.style.marginBottom) : null, renderHTML: a => a.spaceAfter != null ? { style: `margin-bottom:${a.spaceAfter}pt` } : {} }
    } }];
  },
  addCommands() {
    const each = f => ({ state, tr, dispatch }) => {
      const { from, to } = state.selection;
      state.doc.nodesBetween(from, to, (n, pos) => { if (n.type.name === 'paragraph' || n.type.name === 'heading') tr.setNodeMarkup(pos, undefined, { ...n.attrs, ...f(n.attrs) }); });
      dispatch?.(tr); return true;
    };
    return {
      setPara: attrs => each(() => attrs),
      shiftIndent: d => each(a => ({ indent: Math.max(0, Math.min(10, (a.indent || 0) + d)) }))
    };
  },
  addKeyboardShortcuts() {
    const inside = n => this.editor.isActive(n);
    return {
      Tab: () => { if (inside('table') || inside('listItem')) return false; return this.editor.commands.insertContent('\t'); },
      'Shift-Tab': () => { if (inside('table') || inside('listItem')) return false; return this.editor.commands.shiftIndent(-1); },
      'Mod-Enter': () => this.editor.commands.insertPageBreak()
    };
  }
});
const PageBreak = Node.create({
  name: 'pageBreak', group: 'block', atom: true, selectable: true,
  parseHTML: () => [{ tag: 'div.pagebreak' }],
  renderHTML: () => ['div', { class: 'pagebreak' }],
  addCommands() { return { insertPageBreak: () => ({ chain }) => chain().insertContent([{ type: 'pageBreak' }, { type: 'paragraph' }]).run() }; }
});
const bg = { background: { default: null, parseHTML: e => e.dataset.bg || null, renderHTML: a => a.background ? { 'data-bg': a.background, style: `background-color:${a.background}` } : {} } };
const Img = Image.extend({
  addAttributes() { return { ...this.parent?.(), width: { default: null, parseHTML: e => num(e.getAttribute('width')), renderHTML: a => a.width ? { width: Math.round(a.width) } : {} }, height: { default: null, rendered: false } }; },
  renderHTML({ HTMLAttributes }) { return ['img', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes)]; }
});
export const extensions = [
  StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true, protocols: ['mailto'], HTMLAttributes: { target: null, rel: null } }, trailingNode: { node: 'paragraph' } }),
  TextStyleKit.configure({ lineHeight: false }),
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Highlight.configure({ multicolor: true }), Subscript, Superscript,
  Table.configure({ resizable: true, lastColumnResizable: false }), TableRow,
  TableCell.extend({ addAttributes() { return { ...this.parent?.(), ...bg }; } }),
  TableHeader.extend({ addAttributes() { return { ...this.parent?.(), ...bg }; } }),
  Img.configure({ inline: true, allowBase64: true }), ParaFormat, PageBreak
];
