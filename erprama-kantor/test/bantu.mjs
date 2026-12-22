import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const req = createRequire(import.meta.url); const { _electron } = req('playwright');
export const OUT = process.env.EK_OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'ek-')); fs.mkdirSync(OUT, { recursive: true });
let bad = 0; export const ok = (c, m, x = '') => { console.log((c ? 'LULUS ' : 'GAGAL ') + m, c ? '' : x); if (!c) { bad++; process.exitCode = 1; } };
export const done = () => console.log(bad ? `\n${bad} gagal` : '\nSemua lulus');
export async function launch(args = [], tag = 'u') {
  const ud = fs.mkdtempSync(path.join(OUT, 'data-' + tag));
  return relaunch(ud, args);
}
export async function relaunch(ud, args = []) {
  const app = await _electron.launch({ executablePath: req('electron'), args: ['--no-sandbox', '--disable-gpu', path.resolve('.'), ...args], env: { ...process.env, EK_USERDATA: ud } });
  app.ud = ud; app.errs = []; const w = p => { p.on('pageerror', e => app.errs.push('ERR ' + e.message)); p.on('console', m => m.type() === 'error' && app.errs.push(m.text())); }; app.on('window', w); app.windows().forEach(w);
  return app;
}
export const saveTo = (app, file) => app.evaluate(({ dialog }, f) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: f }); dialog.showMessageBox = async (w, o) => { (globalThis.msgs ||= []).push(o.message + ' | ' + o.detail); return { response: globalThis.answer ?? 0 }; }; dialog.showErrorBox = (a, b) => { (globalThis.msgs ||= []).push('KOTAK ' + a + ' ' + b); }; }, file);
export async function editor(app, page) { for (let i = 0; i < 150; i++) { for (const p of app.windows()) if (p.url().endsWith(page) && await p.evaluate(() => window.__ek?.ready).catch(() => 0)) return p; await new Promise(r => setTimeout(r, 200)); } throw new Error('Jendela ' + page + ' tidak siap: ' + app.errs.join('; ')); }
