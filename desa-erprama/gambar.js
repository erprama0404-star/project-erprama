// Semua gambar dibuat dengan kode. Cahaya datang dari kiri atas.
const U = 48;
const acak = (x, y, n = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
function bulat(c, x, y, w, h, r, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function oval(c, x, y, a, b, f, rot = 0) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, rot, 0, 7); c.fill(); }
function poli(c, f, ...p) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1]); c.closePath(); c.fill(); }
function garis(c, f, w, ...p) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1]); c.stroke(); }
function daun(c, x, y, l, sudut, f, tebal = .3) { c.save(); c.translate(x, y); c.rotate(sudut); c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * tebal, l, 0); c.quadraticCurveTo(l * .5, l * tebal, 0, 0); c.fill(); c.restore(); }
const bayang = (c, x, y, a, b) => oval(c, x, y, a, b, '#0d3a2440');

function gOrang(c, x, y, arah, langkah, r, topi) { // x,y = telapak kaki
  const s = Math.sin(langkah) * 4, naik = Math.abs(Math.sin(langkah)) * 1.5, kiri = arah === 'kiri', samping = kiri || arah === 'kanan', blk = arah === 'atas';
  bayang(c, x, y, 13, 5); c.save(); c.translate(x, y - naik); if (kiri) c.scale(-1, 1);
  bulat(c, -7, -11 + Math.max(0, s) * .5, 6, 11, 3, r.bawah); bulat(c, 1, -11 + Math.max(0, -s) * .5, 6, 11, 3, r.bawah);
  bulat(c, -9, -26, 18, 18, 6, r.baju); c.save(); c.beginPath(); c.roundRect(-9, -26, 18, 18, 6); c.clip(); c.fillStyle = '#00000022'; c.fillRect(3, -26, 8, 18); c.restore();
  if (r.gaya === 'panjang' || r.gaya === 'sanggul') bulat(c, -9, -14, 18, 7, 3, r.bawah);
  bulat(c, -13, -25 + s * .6, 5, 13, 3, r.baju); bulat(c, 8, -25 - s * .6, 5, 13, 3, r.baju); oval(c, -10.5, -12 + s * .6, 2.8, 2.8, r.kulit); oval(c, 10.5, -12 - s * .6, 2.8, 2.8, r.kulit);
  if (r.gaya === 'panjang') bulat(c, -13, -45, 26, 25, 10, r.rambut);
  oval(c, 0, -36, 12, 11.5, r.kulit);
  c.fillStyle = r.rambut; if (blk) { oval(c, 0, -37, 12.5, 11.5, r.rambut); } else { c.beginPath(); c.arc(0, -37, 12.6, Math.PI * .97, Math.PI * 2.03); c.quadraticCurveTo(4, -42, samping ? 2 : 0, -39); c.quadraticCurveTo(-8, -40, -12.6, -36); c.fill(); }
  if (r.gaya === 'sanggul') oval(c, blk ? 0 : -7, -49, 6, 5, r.rambut);
  if (r.gaya === 'peci') { bulat(c, -11, -52, 22, 10, 3, '#1d2430'); } if (r.gaya === 'blangkon') { c.beginPath(); c.fillStyle = '#4a2f1d'; c.ellipse(0, -42, 13, 9, 0, Math.PI, 0); c.fill(); garis(c, '#d9a441', 1.5, -11, -43, 0, -47, 11, -43); }
  if (!blk) { const g = samping ? 3 : 0; oval(c, -4 + g, -35, 1.6, 2.3, '#241a16'); if (!samping) oval(c, 4, -35, 1.6, 2.3, '#241a16'); else oval(c, 7, -35, 1.4, 2.3, '#241a16'); oval(c, -7 + g, -31, 2.2, 1.4, '#e0705a66'); oval(c, 7 + (samping ? 1 : 0), -31, 2.2, 1.4, '#e0705a66'); garis(c, '#7a3b2c', 1.3, -1.8 + g, -30.5, g, -29.6, 1.8 + g, -30.5); }
  if (topi) { poli(c, '#e2b65a', -19, -40, 0, -58, 19, -40); poli(c, '#c99739', 0, -58, 19, -40, 4, -40); oval(c, 0, -40, 19, 4, '#d3a447'); garis(c, '#a87a2a', 1, -12, -45, 0, -43, 12, -45); }
  c.restore();
}
function gTernak(c, a, x, y, arah, t, siap) {
  c.save(); c.translate(x, y); const j = Math.sin(t) * 1.2;
  if (a === 'ayam') { bayang(c, 0, 0, 10, 4); if (arah < 0) c.scale(-1, 1); garis(c, '#e08a1e', 2, -2, -5, -2, 0); garis(c, '#e08a1e', 2, 3, -5, 3, 0); poli(c, '#8b3f22', -8, -12, -17, -21, -5, -17); oval(c, 0, -11, 10, 8, '#fff7ea'); oval(c, -2, -10, 6, 4.5, '#e6cfae'); oval(c, 8, -19 + j, 5, 5.5, '#fff7ea'); poli(c, '#e08a1e', 12, -20 + j, 17, -18 + j, 12, -16 + j); oval(c, 7, -25 + j, 3, 2.4, '#d0331f'); oval(c, 10, -25 + j, 2, 2, '#d0331f'); oval(c, 9.5, -20 + j, 1.1, 1.3, '#222'); }
  else { const sapi = a === 'sapi', k = sapi ? 1 : .72, w = sapi ? '#c57b45' : '#f2ece0', w2 = sapi ? '#a35f31' : '#d8cdb9'; bayang(c, 0, 0, 24 * k, 7 * k); c.scale(arah < 0 ? -k : k, k); for (const q of [-15, -7, 8, 15]) bulat(c, q - 2.5, -14, 5, 14, 2, w2); bulat(c, -21, -35, 42, 25, 11, w); c.save(); c.beginPath(); c.roundRect(-21, -35, 42, 25, 11); c.clip(); c.fillStyle = w2; c.fillRect(-21, -17, 42, 8); if (sapi) { oval(c, -6, -33, 9, 7, '#fff3e2'); oval(c, 12, -22, 6, 6, '#fff3e2'); } c.restore(); garis(c, w2, 3, -20, -30, -25, -20); c.translate(23, -34 + j); poli(c, '#efe3c8', -6, -8, -9, -17, -2, -9); poli(c, '#efe3c8', 4, -9, 8, -17, 7, -7); daun(c, -6, -5, 11, Math.PI * .95, w2, .5); bulat(c, -8, -10, 18, 19, 8, w); bulat(c, -1, 0, 13, 10, 5, sapi ? '#f3cfb1' : '#e9c9b4'); oval(c, 4, -3, 1.6, 2.2, '#222'); oval(c, 9, 4, 1.2, 1.5, '#7d4a37'); if (!sapi) poli(c, w2, 1, 9, 7, 9, 4, 18); }
  c.restore(); if (siap) gGelembung(c, x, y - (a === 'ayam' ? 34 : a === 'kambing' ? 46 : 62), TERNAK[a].hasil);
}
function gGelembung(c, x, y, id) { bulat(c, x - 13, y - 24, 26, 24, 9, '#fff'); poli(c, '#fff', x - 4, y - 1, x + 4, y - 1, x, y + 5); c.save(); c.translate(x - 10, y - 22); c.scale(.42, .42); gBarang(c, id); c.restore(); }

function gTanaman(c, id, tahap, x, y, t = 0) { // tahap 0..3, x,y = tengah bawah petak
  c.save(); c.translate(x, y); const g = Math.sin(t + x) * .03; c.rotate(g); const H = '#3f9a45', h2 = '#2b7a39', m = '#7cc24f';
  if (tahap === 0) { for (const q of [-10, 0, 10]) oval(c, q, -8 + (q ? 2 : 0), 2.6, 2, '#e9d8a6'); }
  else if (tahap === 1) { for (const q of [-9, 8]) { daun(c, q, -6, 10, -2.4, m, .4); daun(c, q, -6, 10, -.8, H, .4); } }
  else {
    const p = tahap === 3, s = p ? 1 : .72; c.scale(s, s);
    if (id === 'jagung') { for (const q of [-9, 9]) { garis(c, h2, 4, q, 0, q, -46); for (const [a, l, yy] of [[-2.6, 20, -14], [-.5, 20, -20], [-2.5, 18, -28], [-.6, 18, -34]]) daun(c, q, yy, l, a, H, .22); daun(c, q, -44, 12, -1.6, '#d8b255', .3); if (p) { oval(c, q + 4, -24, 5, 10, '#ffd23f', .25); daun(c, q + 2, -14, 16, -1.2, m, .3); } } }
    else if (id === 'padi') { for (let i = -3; i < 4; i++) { const k = i * 5; daun(c, k, 0, 30, -1.57 + i * .13, p ? '#c9b23c' : H, .1); if (p) { garis(c, '#b8952b', 1.6, k, -8, k * 1.4, -32, k * 1.8 + 6, -30); for (let n = 0; n < 4; n++) oval(c, k * 1.7 + 4 + n, -32 + n * 4, 2.6, 2, '#f1c93b', .6); } } }
    else if (id === 'cabai' || id === 'terong') { garis(c, h2, 3, 0, 0, 0, -22); for (const [q, w, r] of [[-9, -20, 11], [9, -20, 11], [0, -31, 12]]) { oval(c, q, w, r, r * .8, h2); oval(c, q - 2, w - 2, r * .75, r * .55, H); } if (p) for (const [q, w] of [[-11, -14], [0, -19], [11, -13], [5, -28]]) id === 'cabai' ? daun(c, q, w - 3, 13, 1.45, '#d92b1c', .28) : (oval(c, q, w + 3, 4, 7, '#6a2f86'), oval(c, q - 1, w, 1.2, 3, '#a873c0'), oval(c, q, w - 4, 3.5, 2, m)); }
    else if (id === 'semangka') { for (const [a, l] of [[-2.9, 20], [-.3, 20], [-2.2, 18], [-1, 18]]) daun(c, 0, -8, l, a, H, .5); if (p) { oval(c, 0, -13, 15, 12, '#2c7a3b'); for (const q of [-8, 0, 8]) { c.strokeStyle = '#8fd06a'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, -13, Math.abs(q) || 1, 11.5, 0, q < 0 ? 1.57 : -1.57, q < 0 ? 4.71 : 1.57); c.stroke(); } oval(c, -5, -19, 4, 2.4, '#ffffff55', -.5); } }
    else if (id === 'kangkung') { for (let i = 0; i < 9; i++) { const q = (i - 4) * 4.4; garis(c, m, 2, q, 0, q * 1.2, -15 - (i % 3) * 5); daun(c, q * 1.2, -13 - (i % 3) * 5, 13, -1.57 + (i - 4) * .22, i % 2 ? H : h2, .28); } }
    else if (id === 'singkong') { garis(c, '#8a5a3a', 4, 0, 0, 0, -32); for (const [q, w] of [[0, -34], [-9, -23], [10, -20]]) { garis(c, '#b8523c', 1.8, 0, w + 7, q, w); for (let i = 0; i < 5; i++) daun(c, q, w, 13, -3 + i * .72, i % 2 ? H : h2, .22); } if (p) { oval(c, -9, -3, 9, 4, '#9a6a45', .2); oval(c, 9, -3, 9, 4, '#84573a', -.2); } }
    else { for (const [q, w, r] of [[-10, -9, 9], [10, -9, 9], [0, -15, 11]]) { oval(c, q, w, r, r * .75, h2); oval(c, q - 2, w - 2, r * .7, r * .5, m); } if (p) for (const q of [-12, 0, 12]) { oval(c, q - 2, -3, 3.6, 3, '#d9ab6a'); oval(c, q + 2, -2, 3.6, 3, '#c5924f'); } }
  }
  c.restore();
}
function gLayu(c, x, y) { garis(c, '#8f7a4c', 3, x, y - 2, x + 2, y - 14, x + 9, y - 16); garis(c, '#8f7a4c', 2, x + 1, y - 8, x - 8, y - 13); daun(c, x + 9, y - 16, 9, 1, '#a8935c', .4); daun(c, x - 8, y - 13, 9, 2, '#a8935c', .4); }
const RINTANG = {
  rumput(c, x, y) { for (let i = 0; i < 7; i++) daun(c, x + (i - 3) * 4, y - 3, 17 + (i % 3) * 4, -1.57 + (i - 3) * .2, i % 2 ? '#4ea24b' : '#2f8240', .14); },
  kayu(c, x, y) { bayang(c, x, y - 4, 20, 6); bulat(c, x - 19, y - 19, 36, 16, 8, '#8a5936'); bulat(c, x - 17, y - 18, 32, 5, 3, '#a87148'); oval(c, x + 15, y - 11, 6, 8, '#e0b984'); oval(c, x + 15, y - 11, 3, 4.5, '#b98953'); }
};
function gPohon(c, x, y, j, t) {
  const g = Math.sin(t * .8 + x) * 2;
  if (j === 0) { bayang(c, x, y - 2, 18, 6); c.strokeStyle = '#8c6b49'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 4); c.quadraticCurveTo(x + 9, y - 40, x + 4 + g, y - 78); c.stroke(); for (let i = 0; i < 5; i++) garis(c, '#6f5238', 1.4, x + 1 + i * 1.6, y - 16 - i * 13, x + 8 + i * .6, y - 17 - i * 13); const q = x + 4 + g, w = y - 80; for (const [a, l, f] of [[.35, 40, '#1f6b3a'], [2.8, 40, '#1f6b3a'], [-.25, 42, '#2f8a45'], [-2.9, 42, '#2f8a45'], [-1, 34, '#4fae52'], [-2.1, 34, '#4fae52'], [1.1, 28, '#1f6b3a'], [2.1, 28, '#1f6b3a']]) daun(c, q, w, l, a, f, .2); for (const [a, b] of [[-5, 5], [4, 7]]) oval(c, q + a, w + b, 5, 5.5, '#7a4e2b'); }
  else if (j === 1) { bayang(c, x, y - 2, 28, 9); bulat(c, x - 5, y - 32, 10, 30, 4, '#7a5335'); for (const [a, b, r, f] of [[-15, -44, 19, '#1f6b3a'], [15, -44, 19, '#1c6034'], [0, -60, 22, '#2f8a45'], [-8, -64, 14, '#4fae52']]) oval(c, x + a + g * .5, y + b, r, r * .88, f); for (const [a, b] of [[-18, -38], [6, -42], [17, -50]]) oval(c, x + a, y + b, 4, 5, '#f3a72e'); }
  else { bayang(c, x, y - 2, 18, 6); bulat(c, x - 5, y - 36, 10, 34, 4, '#9bb25a'); for (const [a, l, f] of [[-.2, 36, '#2f8a45'], [-2.95, 36, '#2f8a45'], [-.9, 40, '#5cb955'], [-2.25, 40, '#5cb955'], [-1.57, 36, '#43a04c']]) daun(c, x + g * .4, y - 34, l, a, f, .32); for (let i = 0; i < 4; i++) oval(c, x + 7 + (i % 2) * 4, y - 30 + i * 4, 4, 2.4, '#ffd84a', .6); }
}
function gBangunan(c, b, malam) {
  const x = b.x * U, y = b.y * U, w = b.w * U, h = b.h * U, a = y + h * .52, dx = b.pintu * U; c.fillStyle = '#0d3a2440'; c.fillRect(x + 6, y + h - 4, w + 6, 12);
  c.fillStyle = b.dinding; c.fillRect(x + 8, a, w - 16, y + h - a); c.fillStyle = '#0000001c'; c.fillRect(x + 8, a, w - 16, 14); for (let i = x + 8; i < x + w - 10; i += 14) garis(c, '#00000012', 1, i, a, i, y + h); c.fillStyle = '#8b7a68'; c.fillRect(x + 6, y + h - 9, w - 12, 9);
  bulat(c, dx + 5, y + h - 46, U - 10, 46, 5, '#5b3620'); bulat(c, dx + 9, y + h - 42, U - 18, 42, 3, '#8a5530'); oval(c, dx + U - 14, y + h - 20, 2.5, 2.5, '#ffd84a');
  for (const q of [x + 24, x + w - 24 - 38]) if (Math.abs(q - dx) > 40) { bulat(c, q, a + 24, 38, 30, 4, '#5b3620'); bulat(c, q + 4, a + 28, 30, 22, 2, malam ? '#ffe08a' : '#a9dcec'); garis(c, '#5b3620', 2.5, q + 19, a + 28, q + 19, a + 50); }
  poli(c, b.atap, x - 10, a + 10, x + w * .22, y + h * .2, x + w * .78, y + h * .2, x + w + 10, a + 10); poli(c, b.atap2, x + w * .22, y + h * .2, x + w * .34, y - 18, x + w * .66, y - 18, x + w * .78, y + h * .2); poli(c, '#00000022', x + w * .5, y + h * .2, x + w * .78, y + h * .2, x + w + 10, a + 10, x + w * .56, a + 10);
  for (let i = 1; i < 4; i++) { const f = i / 4, yy = y + h * .2 + (a + 10 - y - h * .2) * f; garis(c, '#00000020', 2, x + w * .22 * (1 - f) - 10 * f, yy, x + w - w * .22 * (1 - f) + 10 * f, yy); } garis(c, '#fff5', 3, x + w * .34, y - 18, x + w * .66, y - 18);
  if (b.papan) { c.font = '700 17px "Baloo 2","Trebuchet MS",sans-serif'; const l = c.measureText(b.papan).width + 24; bulat(c, x + w / 2 - l / 2, a - 9, l, 25, 6, '#fff'); c.fillStyle = '#173528'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.papan, x + w / 2, a + 5); }
}
const BENDA = {
  peti(c, x, y) { bayang(c, x, y - 3, 23, 7); bulat(c, x - 21, y - 31, 42, 29, 4, '#8a5530'); bulat(c, x - 21, y - 37, 42, 12, 4, '#b5753f'); garis(c, '#5b3620', 2, x - 20, y - 15, x + 20, y - 15); bulat(c, x - 5, y - 28, 10, 9, 2, '#ffd84a'); },
  sumur(c, x, y) { bayang(c, x, y - 3, 23, 8); garis(c, '#6f4a2c', 5, x - 17, y - 16, x - 17, y - 54); garis(c, '#6f4a2c', 5, x + 17, y - 16, x + 17, y - 54); bulat(c, x - 21, y - 24, 42, 22, 8, '#99a3a1'); bulat(c, x - 21, y - 11, 42, 9, 6, '#7b8785'); oval(c, x, y - 24, 21, 7, '#b9c2c0'); oval(c, x, y - 24, 16, 5, '#2b7fa3'); poli(c, '#b4472d', x - 27, y - 48, x, y - 68, x + 27, y - 48); poli(c, '#93351f', x, y - 68, x + 27, y - 48, x + 6, y - 48); },
  papan(c, x, y) { bayang(c, x, y - 2, 18, 5); garis(c, '#6f4a2c', 5, x - 14, y - 3, x - 14, y - 40); garis(c, '#6f4a2c', 5, x + 14, y - 3, x + 14, y - 40); bulat(c, x - 22, y - 46, 44, 28, 4, '#b5753f'); bulat(c, x - 17, y - 42, 15, 19, 1, '#fff'); bulat(c, x + 2, y - 40, 14, 13, 1, '#ffe9a8'); garis(c, '#7b8785', 1.4, x - 14, y - 37, x - 5, y - 37); garis(c, '#7b8785', 1.4, x - 14, y - 32, x - 7, y - 32); },
  palung(c, x, y, isi) { bayang(c, x, y - 2, 22, 5); poli(c, '#8a5530', x - 22, y - 20, x + 22, y - 20, x + 17, y - 2, x - 17, y - 2); bulat(c, x - 23, y - 24, 46, 8, 3, '#6b4023'); if (isi) for (let i = 0; i < 7; i++) daun(c, x - 16 + i * 5, y - 20, 12, -1.9 + i * .12, i % 2 ? '#9cc94f' : '#d6c25a', .2); }
};
function gBarang(c, id) { // ikon 48x48
  const b = BARANG[id]; if (id in ALAT) {
    if (id === 'gembor') { bulat(c, 12, 18, 22, 22, 4, '#3b8ea8'); bulat(c, 12, 18, 7, 22, 4, '#62b3ca'); c.strokeStyle = '#2b6f86'; c.lineWidth = 4; c.beginPath(); c.arc(23, 18, 9, Math.PI, 0); c.stroke(); garis(c, '#2b6f86', 5, 33, 34, 42, 21); poli(c, '#62b3ca', 37, 19, 45, 14, 47, 23, 42, 26); return; }
    garis(c, '#8a5530', 5, 12, 42, 32, 12); garis(c, '#b5753f', 2, 11, 41, 31, 11);
    if (id === 'cangkul') poli(c, '#8f9ba0', 26, 6, 44, 17, 38, 27, 30, 17); if (id === 'kapak') { poli(c, '#8f9ba0', 26, 8, 38, 4, 46, 18, 40, 27, 33, 18); garis(c, '#dbe3e6', 2, 39, 5, 46, 18, 41, 26); }
    if (id === 'sabit') { c.strokeStyle = '#8f9ba0'; c.lineWidth = 6; c.beginPath(); c.arc(25, 20, 14, -1.9, 1.2); c.stroke(); } return;
  }
  if (b?.bibit) { poli(c, '#e8d3a2', 9, 13, 39, 13, 42, 44, 6, 44); poli(c, '#cdb27a', 9, 13, 39, 13, 37, 7, 11, 7); c.save(); c.translate(24, 39); c.scale(.55, .55); gTanaman(c, b.bibit, 3, 0, 0); c.restore(); return; }
  switch (id) {
    case 'telur': oval(c, 24, 26, 12, 15, '#fff3df'); oval(c, 27, 30, 8, 9, '#f0dcbd'); oval(c, 20, 20, 3, 4, '#fff'); break;
    case 'susukambing': case 'sususapi': bulat(c, 14, 14, 20, 30, 6, '#fff'); bulat(c, 26, 14, 8, 30, 6, '#d9e6ea'); bulat(c, 18, 5, 12, 10, 3, '#d9e6ea'); bulat(c, 14, 25, 20, 11, 0, id === 'sususapi' ? '#c57b45' : '#6aa7c4'); break;
    case 'kayu': for (const [x, y] of [[4, 28], [18, 28], [11, 16]]) { bulat(c, x, y, 26, 12, 6, '#8a5936'); oval(c, x + 22, y + 6, 5, 6, '#e0b984'); } break;
    case 'pakan': for (let i = 0; i < 8; i++) daun(c, 24 + (i - 4) * 1.5, 42, 36, -1.57 + (i - 3.5) * .14, i % 2 ? '#d6c25a' : '#8cbc4a', .1); garis(c, '#8a5530', 4, 17, 29, 31, 29); break;
    case 'jamu': bulat(c, 13, 16, 22, 28, 7, '#a65a1f'); bulat(c, 28, 16, 7, 28, 6, '#84430f'); bulat(c, 19, 6, 10, 11, 2, '#c98a4a'); bulat(c, 13, 25, 22, 10, 0, '#ffe9a8'); break;
    case 'lemper': for (const [x, y] of [[8, 14], [14, 26]]) { bulat(c, x, y, 27, 12, 5, '#2f8a45'); garis(c, '#1f6b3a', 2, x + 5, y, x + 5, y + 12); garis(c, '#1f6b3a', 2, x + 22, y, x + 22, y + 12); } break;
    case 'jagung': case 'jagungbakar': daun(c, 14, 40, 34, -1, '#4fae52', .3); oval(c, 25, 22, 8, 17, id === 'jagung' ? '#ffd23f' : '#d9952b', .5); for (let i = 0; i < 9; i++) oval(c, 21 + (i % 3) * 4 + (i / 3 | 0) * 2, 30 - (i / 3 | 0) * 8, 1.4, 1.4, id === 'jagung' ? '#d9a51e' : '#6b3d14'); daun(c, 13, 41, 26, -.7, '#2f8a45', .35); break;
    case 'cabai': c.save(); c.translate(24, 8); for (const a of [1.9, 1.35]) daun(c, 0, 0, 36, a, a > 1.5 ? '#d92b1c' : '#b51f12', .2); daun(c, 0, 2, 10, -1, '#2f8a45', .5); c.restore(); break;
    case 'terong': oval(c, 25, 27, 10, 16, '#6a2f86', .3); oval(c, 21, 24, 3, 8, '#a873c0', .3); oval(c, 29, 12, 7, 5, '#4fae52', .3); garis(c, '#2f8a45', 4, 30, 11, 33, 4); break;
    case 'semangka': c.save(); c.translate(24, 18); c.fillStyle = '#2c7a3b'; c.beginPath(); c.arc(0, 0, 21, 0, Math.PI); c.fill(); c.fillStyle = '#e8f6d8'; c.beginPath(); c.arc(0, 0, 18, 0, Math.PI); c.fill(); c.fillStyle = '#e8412f'; c.beginPath(); c.arc(0, 0, 16, 0, Math.PI); c.fill(); for (const [x, y] of [[-8, 4], [0, 6], [8, 4], [-4, 10], [4, 10]]) oval(c, x, y, 1.4, 2, '#2a1a14'); c.restore(); break;
    case 'singkong': oval(c, 20, 22, 7, 18, '#8a5a3a', .5); oval(c, 30, 28, 7, 17, '#a06d47', .2); oval(c, 28, 24, 2, 9, '#c08e62', .2); break;
    case 'kacang': for (const [x, y] of [[17, 18], [29, 30]]) { oval(c, x, y, 7, 6, '#d9ab6a'); oval(c, x + 8, y + 5, 7, 6, '#c5924f'); } break;
    case 'getuk': for (const [x, y, f] of [[7, 26, '#f7b0c0'], [24, 26, '#fff3df'], [15, 13, '#a8d97c']]) { bulat(c, x, y, 17, 14, 3, f); for (let i = 0; i < 4; i++) oval(c, x + 3 + i * 4, y + 3, 2, 1, '#fff'); } break;
    case 'nasigoreng': case 'tumis': oval(c, 24, 32, 21, 10, '#e4ecef'); oval(c, 24, 29, 16, 8, id === 'tumis' ? '#2f8a45' : '#d9952b'); if (id === 'tumis') for (let i = 0; i < 6; i++) daun(c, 14 + i * 4, 30, 12, -2 + i * .4, i % 2 ? '#7cc24f' : '#4fae52', .3); else { oval(c, 24, 23, 10, 6, '#fff'); oval(c, 24, 22, 4.5, 3.4, '#ffc02e'); daun(c, 33, 30, 9, -.5, '#d92b1c', .3); } break;
    default: c.save(); c.translate(24, 44); if (id === 'padi') { c.scale(1.1, 1.1); } gTanaman(c, id, 3, 0, 0); c.restore();
  }
}
const ikon = id => { const e = document.createElement('canvas'); e.width = e.height = 96; const c = e.getContext('2d'); c.scale(2, 2); gBarang(c, id); return e; };

function gPoster(e) { // layar judul: fajar di sawah bertingkat
  const d = Math.min(devicePixelRatio || 1, 2), W = e.clientWidth, H = e.clientHeight, c = e.getContext('2d'); e.width = W * d; e.height = H * d; c.scale(d, d);
  let g = c.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, '#3fa7c4'); g.addColorStop(1, '#ffe7a6'); c.fillStyle = g; c.fillRect(0, 0, W, H); oval(c, W * .5, H * .47, H * .11, H * .11, '#fff3c4');
  const bukit = (y, a, f, n) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 12) c.lineTo(x, y + Math.sin(x / W * n + n) * a + Math.sin(x / W * n * 2.3) * a * .4); c.lineTo(W, H); c.fill(); };
  const k = Math.min(1.2, Math.max(.75, W / 1000)) * H / 760; poli(c, '#7fb9bd', W * .02, H * .6, W * .27, H * .27, W * .33, H * .285, W * .62, H * .6); poli(c, '#6aa7ae', W * .27, H * .27, W * .33, H * .285, W * .62, H * .6, W * .36, H * .6); poli(c, '#8fc6c2', W * .5, H * .6, W * .8, H * .36, W * 1.1, H * .6);
  bukit(H * .54, H * .03, '#5ea37a', 5); const s = ['#3f9a5a', '#57b05a', '#8cc653', '#3d9552', '#6cbb55']; for (let i = 0; i < 5; i++) { bukit(H * (.59 + i * .055), H * .022, '#2a7446', 4 + i); bukit(H * (.598 + i * .055), H * .022, s[i], 4 + i); }
  c.save(); c.translate(W * .76 - 130 * k, H * .53); c.scale(k, k); gBangunan(c, { x: 0, y: 0, w: 5, h: 4, pintu: 2, dinding: '#e9cf9c', atap: '#c4512f', atap2: '#d9673d' }, true); c.restore();
  for (const [x, y, j, z] of [[.08, .78, 0, 1.8], [.95, .8, 0, 1.6], [.2, .72, 2, 1.2], [.6, .7, 1, 1]]) { c.save(); c.translate(W * x, H * y); c.scale(k * z, k * z); gPohon(c, 0, 0, j, 1); c.restore(); }
  c.save(); c.translate(W * .42, H * .735); c.scale(k * 2.5, k * 2.5); gTanaman(c, 'jagung', 3, -46, 2); gTanaman(c, 'cabai', 3, -78, 5); gOrang(c, 0, 0, 'bawah', .6, PEMAIN, true); gTernak(c, 'ayam', 36, 5, -1, 1); gTernak(c, 'kambing', 72, 0, -1, 0); c.restore();
  g = c.createLinearGradient(0, H * .8, 0, H); g.addColorStop(0, '#1f6b4500'); g.addColorStop(1, '#123f2b'); c.fillStyle = g; c.fillRect(0, H * .8, W, H * .2);
}
const PEMAIN = { kulit: '#c08457', baju: '#d2452f', bawah: '#2e4a78', rambut: '#2a1b16', gaya: 'pendek' };
