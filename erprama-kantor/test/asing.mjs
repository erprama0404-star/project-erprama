// Berkas buatan aplikasi lain (LibreOffice): harus terbuka, dan berkas asli tidak boleh tertimpa diam-diam.
import fs from 'node:fs'; import { launch, saveTo, editor, ok, done, OUT } from './bantu.mjs';
for (const [f, page] of [['asing.docx', 'doc.html'], ['asing.xlsx', 'sheet.html']]) {
  const a = await launch([OUT + '/' + f]), p = await editor(a, page), before = fs.readFileSync(OUT + '/' + f); await saveTo(a, OUT + '/salinan-' + f);
  if (page === 'doc.html') { console.log(await p.evaluate(() => __ek.editor.getHTML().replace(/base64,[^"]+/g, '…').slice(0, 1500))); await p.evaluate(() => __ek.editor.commands.insertContent('ubah ')); }
  else { console.log(JSON.stringify(await p.evaluate(() => __ek.book().getActiveSheet().getRange('A1:E9').getValues()))); await p.evaluate(() => __ek.book().getActiveSheet().getRange('H1').setValue('ubah')); }
  await p.screenshot({ path: OUT + '/' + f + '.png' });
  await a.evaluate(() => { globalThis.answer = 2; }); ok(await p.evaluate(() => __ek.flow.run('save')) === false, 'batal tidak menyimpan');
  await a.evaluate(() => { globalThis.answer = 0; }); ok(await p.evaluate(() => __ek.flow.run('save')) && fs.existsSync(OUT + '/salinan-' + f), 'tersimpan sebagai salinan'); ok(before.equals(fs.readFileSync(OUT + '/' + f)), 'berkas asli ' + f + ' utuh');
  ok((await a.evaluate(() => msgs.join())).includes('aplikasi lain'), 'peringatan tampil'); ok(!a.errs.length, 'tanpa galat', a.errs.slice(0, 5).join('\n')); await a.close();
}
fs.writeFileSync(OUT + '/rusak.docx', 'bukan zip'); fs.writeFileSync(OUT + '/rusak.xlsx', 'bukan zip');
const a = await launch(); const hm = await a.firstWindow(); await hm.waitForSelector('.make button'); await saveTo(a, OUT + '/x');
for (const f of ['rusak.docx', 'rusak.xlsx', 'tidakada.docx']) { await a.evaluate(({ app }, f) => { globalThis.msgs = []; app.emit('second-instance', {}, ['x', f], '/'); }, OUT + '/' + f); let m = ''; for (let i = 0; i < 50 && !m; i++) { await new Promise(r => setTimeout(r, 200)); m = await a.evaluate(() => msgs.join()); } ok(/tidak bisa dibuka|tidak ditemukan/.test(m), 'berkas rusak/hilang ditolak: ' + f, m); await new Promise(r => setTimeout(r, 600)); }
ok(a.windows().length === 1, 'kembali ke halaman awal', a.windows().length); await a.close();
done(); process.exit();
