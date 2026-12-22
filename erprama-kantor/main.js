// Proses utama Erprama Dokumen: jendela, berkas, cetak/PDF, dan pemulihan otomatis.
const { app, BrowserWindow, Menu, dialog, ipcMain, shell, session } = require('electron');
const fs = require('fs'), path = require('path'), crypto = require('crypto');

if (process.env.EK_USERDATA) app.setPath('userData', process.env.EK_USERDATA);
// Aplikasi ini luring: jangan biarkan Chromium menghubungi server pembaruan atau kamus.
for (const s of ['disable-component-update', 'disable-background-networking', 'disable-domain-reliability']) app.commandLine.appendSwitch(s);
if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

const DIST = path.join(__dirname, 'dist');
const KINDS = {
  doc: { page: 'doc.html', label: 'Naskah', ext: ['docx', 'naskah', 'txt'], blank: 'Naskah baru' },
  sheet: { page: 'sheet.html', label: 'Lembar', ext: ['xlsx', 'lembar', 'csv'], blank: 'Lembar baru' }
};
const EXT_NAME = { docx: 'Dokumen Word (.docx)', naskah: 'Erprama Naskah (.naskah)', txt: 'Teks biasa (.txt)', xlsx: 'Buku kerja Excel (.xlsx)', lembar: 'Erprama Lembar (.lembar)', csv: 'CSV, satu lembar (.csv)' };
const kindOf = p => Object.keys(KINDS).find(k => KINDS[k].ext.includes(extOf(p)));
const extOf = p => path.extname(p).slice(1).toLowerCase();
const wins = new Map(); // webContents.id -> state
let home = null;

const dataFile = n => path.join(app.getPath('userData'), n);
const recDir = () => { const d = dataFile('pemulihan'); fs.mkdirSync(d, { recursive: true }); return d; };
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const getRecents = () => readJson(dataFile('terbaru.json'), []).filter(r => r && typeof r.path === 'string');
function addRecent(p) {
  const list = [{ path: p, at: Date.now() }, ...getRecents().filter(r => r.path !== p)].slice(0, 20);
  try { fs.writeFileSync(dataFile('terbaru.json'), JSON.stringify(list)); } catch {}
  home?.webContents.send('home-refresh');
}
function writeAtomic(file, bytes) {
  const tmp = file + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
  try { fs.writeFileSync(tmp, bytes); fs.renameSync(tmp, file); }
  catch (e) { try { fs.unlinkSync(tmp); } catch {} throw e; }
}

function baseWindow(opts) {
  const w = new BrowserWindow({
    show: false, backgroundColor: '#eceef3', autoHideMenuBar: false, icon: path.join(DIST, 'icon.png'), ...opts,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false }
  });
  w.once('ready-to-show', () => w.show());
  w.webContents.setWindowOpenHandler(({ url }) => { if (/^(https?|mailto):/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  w.webContents.on('will-navigate', e => e.preventDefault());
  return w;
}
function openHome() {
  if (home) { home.show(); home.focus(); return; }
  home = baseWindow({ width: 980, height: 680, minWidth: 720, minHeight: 520, title: 'Erprama Dokumen' });
  home.on('closed', () => { home = null; });
  home.loadFile(path.join(DIST, 'home.html'));
}
function openEditor(kind, file, recovery) {
  if (file) for (const s of wins.values()) if (s.path === file) { s.win.show(); s.win.focus(); return; }
  const K = KINDS[kind];
  const win = baseWindow({ width: 1280, height: 820, minWidth: 860, minHeight: 560, title: K.blank });
  const id = win.webContents.id;
  const st = { win, kind, path: file || null, dirty: !!recovery, foreign: false, pending: null, recovery, rid: recovery?.id || crypto.randomUUID(), closing: false };
  wins.set(id, st);
  win.on('page-title-updated', e => e.preventDefault());
  win.on('close', e => {
    if (st.closing || !st.dirty) return;
    e.preventDefault();
    const r = dialog.showMessageBoxSync(win, { type: 'question', message: `Simpan perubahan pada "${nameOf(st)}"?`, detail: 'Perubahan yang belum disimpan akan hilang.', buttons: ['Simpan', 'Jangan simpan', 'Batal'], defaultId: 0, cancelId: 2, noLink: true });
    if (r === 0) win.webContents.send('cmd', 'save-close');
    if (r === 1) { st.closing = true; win.close(); }
  });
  win.on('closed', () => { wins.delete(id); dropRecovery(st.rid); if (!wins.size && !home) app.quit(); });
  setTitle(st);
  win.loadFile(path.join(DIST, K.page));
  home?.close();
}
const nameOf = st => st.path ? path.basename(st.path) : KINDS[st.kind].blank;
function setTitle(st) { st.win.setTitle(`${st.dirty ? '• ' : ''}${nameOf(st)} | Erprama ${KINDS[st.kind].label}`); }
function dropRecovery(id) { if (/^[\w-]+$/.test(id)) try { fs.unlinkSync(path.join(recDir(), id + '.json')); } catch {} }

function openPath(p) {
  const kind = kindOf(p);
  if (!kind) return dialog.showErrorBox('Format belum didukung', `${path.basename(p)} tidak bisa dibuka. Format yang didukung: ${[...KINDS.doc.ext, ...KINDS.sheet.ext].map(e => '.' + e).join(', ')}.`);
  if (!fs.existsSync(p)) return dialog.showErrorBox('Berkas tidak ditemukan', `${p}\nMungkin sudah dipindahkan atau dihapus.`);
  openEditor(kind, p);
}
async function openDialog(win) {
  const all = [...KINDS.doc.ext, ...KINDS.sheet.ext];
  const r = await dialog.showOpenDialog(win, { title: 'Buka berkas', properties: ['openFile', 'multiSelections'], filters: [{ name: 'Semua yang didukung', extensions: all }, { name: 'Dokumen', extensions: KINDS.doc.ext }, { name: 'Spreadsheet', extensions: KINDS.sheet.ext }] });
  if (!r.canceled) r.filePaths.forEach(openPath);
}

const S = e => { const s = wins.get(e.sender.id); if (!s) throw new Error('Jendela tidak dikenal'); return s; };
const handle = (n, f) => ipcMain.handle(n, async (e, ...a) => f(e, ...a));
handle('new', (e, kind) => { if (KINDS[kind]) openEditor(kind); });
handle('open-dialog', e => openDialog(BrowserWindow.fromWebContents(e.sender)));
handle('open-recent', (e, p) => { if (getRecents().some(r => r.path === p)) openPath(p); });
handle('forget-recent', (e, p) => fs.writeFileSync(dataFile('terbaru.json'), JSON.stringify(getRecents().filter(r => r.path !== p))));
handle('home-data', () => ({
  version: app.getVersion(),
  recents: getRecents().map(r => ({ ...r, name: path.basename(r.path), dir: path.dirname(r.path), kind: kindOf(r.path), exists: fs.existsSync(r.path) })),
  recovery: fs.readdirSync(recDir()).filter(f => f.endsWith('.json')).map(f => readJson(path.join(recDir(), f))).filter(r => r && KINDS[r.kind] && ![...wins.values()].some(s => s.rid === r.id)).map(({ id, kind, name, at }) => ({ id, kind, name, at }))
}));
handle('recover', (e, id) => { if (!/^[\w-]+$/.test(id)) return; const r = readJson(path.join(recDir(), id + '.json')); if (r && KINDS[r.kind]) openEditor(r.kind, null, r); });
handle('discard-recovery', (e, id) => dropRecovery(id));
handle('init', e => {
  const s = S(e);
  if (s.recovery) return { name: s.recovery.name, ext: 'recovery', data: s.recovery.data };
  if (!s.path) return { name: nameOf(s) };
  return { name: nameOf(s), ext: extOf(s.path), bytes: fs.readFileSync(s.path) };
});
handle('loaded', (e, { foreign }) => { const s = S(e); s.foreign = !!foreign; if (s.path) addRecent(s.path); });
handle('load-failed', (e, msg) => { const s = S(e); dialog.showErrorBox('Berkas tidak bisa dibuka', `${nameOf(s)}\n${String(msg).slice(0, 300)}`); s.closing = true; openHome(); s.win.close(); });
handle('dirty', (e, d) => { const s = S(e); s.dirty = !!d; setTitle(s); if (!d) dropRecovery(s.rid); });
handle('recovery-save', (e, data) => { const s = S(e); if (s.dirty) writeAtomic(path.join(recDir(), s.rid + '.json'), JSON.stringify({ id: s.rid, kind: s.kind, name: nameOf(s), at: Date.now(), data })); });
handle('save-target', async (e, { as, lossy }) => {
  const s = S(e), K = KINDS[s.kind]; let target = as ? null : s.path;
  if (target && s.foreign && extOf(target) !== K.ext[1]) {
    const r = await dialog.showMessageBox(s.win, { type: 'warning', message: 'Berkas ini dibuat di aplikasi lain', detail: 'Beberapa hal yang belum didukung Erprama Dokumen (misalnya makro, grafik, atau catatan kaki) akan hilang jika berkas aslinya ditimpa. Lebih aman menyimpan salinan.', buttons: ['Simpan salinan', 'Timpa berkas asli', 'Batal'], defaultId: 0, cancelId: 2, noLink: true });
    if (r.response === 2) return null;
    if (r.response === 0) target = null;
  }
  if (!target) {
    const base = s.path ? path.join(path.dirname(s.path), path.basename(s.path, path.extname(s.path)) + (s.foreign && !as ? ' - salinan' : '')) : path.join(app.getPath('documents'), K.blank);
    const pref = s.path && K.ext.includes(extOf(s.path)) ? extOf(s.path) : K.ext[0];
    const order = [pref, ...K.ext.filter(x => x !== pref)];
    const r = await dialog.showSaveDialog(s.win, { title: 'Simpan', defaultPath: base + '.' + pref, filters: order.map(x => ({ name: EXT_NAME[x], extensions: [x] })) });
    if (r.canceled || !r.filePath) return null;
    target = K.ext.includes(extOf(r.filePath)) ? r.filePath : r.filePath + '.' + pref;
    if (target !== r.filePath && fs.existsSync(target)) {
      const q = await dialog.showMessageBox(s.win, { type: 'warning', message: `${path.basename(target)} sudah ada. Timpa?`, buttons: ['Timpa', 'Batal'], defaultId: 1, cancelId: 1, noLink: true });
      if (q.response) return null;
    }
  }
  const ext = extOf(target), loss = lossy?.[ext];
  if (loss?.length) {
    const r = await dialog.showMessageBox(s.win, { type: 'warning', message: `Sebagian isi tidak ikut tersimpan ke .${ext}`, detail: `Yang hilang: ${loss.join(', ')}.\nSimpan sebagai .${K.ext[1]} agar semuanya tetap utuh.`, buttons: ['Tetap simpan', 'Batal'], defaultId: 0, cancelId: 1, noLink: true });
    if (r.response) return null;
  }
  s.pending = target;
  return { ext };
});
handle('write', (e, bytes) => {
  const s = S(e); if (!s.pending) throw new Error('Tujuan simpan belum dipilih');
  const target = s.pending; s.pending = null;
  try { writeAtomic(target, Buffer.from(bytes)); }
  catch (err) { dialog.showErrorBox('Gagal menyimpan', `${path.basename(target)} tidak bisa ditulis. Tutup berkas itu di aplikasi lain, lalu coba lagi.\n(${err.code || err.message})`); return null; }
  s.path = target; s.foreign = false; s.dirty = false; setTitle(s); addRecent(target); dropRecovery(s.rid);
  return { name: nameOf(s) };
});
handle('close-now', e => { const s = S(e); s.closing = true; s.win.close(); });
handle('pdf', async (e, { html, opts, print }) => {
  const s = S(e);
  const tmp = path.join(app.getPath('temp'), 'ek-' + crypto.randomUUID() + '.html');
  let out = null;
  if (!print) {
    const base = s.path ? s.path.slice(0, -path.extname(s.path).length) : path.join(app.getPath('documents'), nameOf(s));
    const r = await dialog.showSaveDialog(s.win, { title: 'Ekspor PDF', defaultPath: base + '.pdf', filters: [{ name: 'PDF', extensions: ['pdf'] }] });
    if (r.canceled) return null; out = r.filePath;
  }
  fs.writeFileSync(tmp, html);
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: false } });
  try {
    await w.loadFile(tmp);
    const o = { landscape: !!opts.landscape, pageSize: opts.pageSize, printBackground: true, margins: opts.margins };
    if (print) {
      return await new Promise(res => w.webContents.print({ printBackground: true, landscape: o.landscape, pageSize: o.pageSize }, (ok, why) => { if (!ok && !/cancel/i.test(why)) dialog.showErrorBox('Gagal mencetak', why); res(ok); }));
    }
    const pdf = await w.webContents.printToPDF({ ...o, preferCSSPageSize: false, displayHeaderFooter: !!(opts.header || opts.footer), headerTemplate: opts.header || '<span></span>', footerTemplate: opts.footer || '<span></span>' });
    writeAtomic(out, pdf); return out;
  } catch (err) { dialog.showErrorBox('Gagal membuat PDF', err.message); return null; }
  finally { w.destroy(); try { fs.unlinkSync(tmp); } catch {} }
});
handle('ask', async (e, o) => (await dialog.showMessageBox(BrowserWindow.fromWebContents(e.sender), { type: 'info', message: String(o.message), detail: o.detail && String(o.detail), buttons: o.buttons || ['OK'], noLink: true })).response);

function buildMenu() {
  const cmd = c => (_, w) => { if (w && wins.has(w.webContents.id)) w.webContents.send('cmd', c); };
  const mac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { label: 'Berkas', submenu: [
      { label: 'Naskah baru', accelerator: 'CmdOrCtrl+N', click: () => openEditor('doc') },
      { label: 'Lembar baru', accelerator: 'CmdOrCtrl+Shift+N', click: () => openEditor('sheet') },
      { label: 'Buka…', accelerator: 'CmdOrCtrl+O', click: (_, w) => openDialog(w) },
      { label: 'Halaman awal', click: openHome },
      { type: 'separator' },
      { label: 'Simpan', accelerator: 'CmdOrCtrl+S', click: cmd('save') },
      { label: 'Simpan sebagai…', accelerator: 'CmdOrCtrl+Shift+S', click: cmd('save-as') },
      { type: 'separator' },
      { label: 'Ekspor PDF…', click: cmd('pdf') },
      { label: 'Cetak…', accelerator: 'CmdOrCtrl+P', click: cmd('print') },
      { type: 'separator' },
      { label: 'Tutup jendela', accelerator: 'CmdOrCtrl+W', click: (_, w) => w?.close() }
    ] },
    ...(mac ? [{ label: 'Edit', role: 'editMenu' }] : []),
    { label: 'Tampilan', submenu: [{ label: 'Layar penuh', role: 'togglefullscreen' }] },
    { label: 'Bantuan', submenu: [{ label: 'Tentang Erprama Dokumen', click: (_, w) => dialog.showMessageBox(w, { type: 'info', message: 'Erprama Dokumen ' + app.getVersion(), detail: 'Aplikasi mandiri untuk dokumen dan spreadsheet. Tidak berafiliasi dengan Microsoft.\nDibuat dengan Electron, Tiptap, Univer, docx, dan ExcelJS. Daftar lisensi ada di folder aplikasi.', buttons: ['OK'] }) }] }
  ]));
}
const fileArgs = (argv, cwd) => argv.slice(1).filter(a => !a.startsWith('-') && /\.\w+$/.test(a) && kindOf(a)).map(a => path.resolve(cwd, a));
app.on('second-instance', (e, argv, cwd) => { const f = fileArgs(argv, cwd); f.length ? f.forEach(openPath) : openHome(); });
app.on('open-file', (e, p) => { e.preventDefault(); app.whenReady().then(() => openPath(p)); });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => {
  session.defaultSession.setSpellCheckerEnabled(false);
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, cb) => cb({ cancel: true }));
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(/clipboard/.test(perm)));
  buildMenu();
  const f = fileArgs(process.argv, process.cwd()).filter(p => p !== __filename);
  f.forEach(openPath);
  if (!wins.size) openHome();
});
