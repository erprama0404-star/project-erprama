// Kumpulkan teks lisensi semua pustaka yang ikut terpasang.
import fs from 'node:fs'; import path from 'node:path';
const seen = new Map(), skip = /^(electron|electron-builder|esbuild)$/;
function walk(name, from) {
  let d = from, p; for (;;) { p = path.join(d, 'node_modules', name); if (fs.existsSync(p + '/package.json')) break; const u = path.dirname(d); if (u === d) return; d = u; }
  if (seen.has(p)) return; const j = JSON.parse(fs.readFileSync(p + '/package.json')); const f = fs.readdirSync(p).find(x => /^(licen[sc]e|copying)/i.test(x));
  seen.set(p, `${j.name} ${j.version} (${typeof j.license === 'string' ? j.license : JSON.stringify(j.license || j.licenses || 'tidak tercantum')})\n${f && fs.statSync(path.join(p, f)).isFile() ? fs.readFileSync(path.join(p, f), 'utf8') : 'Lihat ' + (j.homepage || j.repository?.url || 'npmjs.com')}`);
  for (const k of Object.keys(j.dependencies || {})) walk(k, p);
}
for (const k of Object.keys(JSON.parse(fs.readFileSync('package.json')).devDependencies)) if (!skip.test(k)) walk(k, process.cwd());
fs.writeFileSync('dist/LISENSI-PIHAK-KETIGA.txt', [...seen.values()].sort().join('\n\n' + '='.repeat(70) + '\n\n'));
