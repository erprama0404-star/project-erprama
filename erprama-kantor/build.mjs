import { build } from 'esbuild'; import fs from 'node:fs';
fs.rmSync('dist', { recursive: true, force: true }); fs.cpSync('static', 'dist', { recursive: true }); if (fs.existsSync('build/icon.png')) fs.copyFileSync('build/icon.png', 'dist/icon.png');
const cssText = { name: 'css-text', setup(b) { b.onLoad({ filter: /content\.css$/ }, a => a.with?.type === 'text' || a.suffix === '?text' ? { contents: fs.readFileSync(a.path, 'utf8'), loader: 'text' } : undefined); b.onResolve({ filter: /content\.css$/ }, a => a.kind === 'import-statement' ? { path: new URL('./src/content.css', import.meta.url).pathname, suffix: '?text' } : undefined); } };
const o = { bundle: true, minify: true, outdir: 'dist', target: 'chrome130', legalComments: 'none', define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' }, plugins: [cssText], loader: { '.woff2': 'dataurl', '.woff': 'dataurl', '.ttf': 'dataurl', '.svg': 'dataurl', '.png': 'dataurl' }, logLevel: 'warning' };
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['doc', 'home', 'sheet'];
await build({ ...o, entryPoints: pages.flatMap(p => [`src/${p}.js`, `src/${p}.css`]), format: 'iife' });
