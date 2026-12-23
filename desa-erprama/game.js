const $ = id => document.getElementById(id), KUNCI = 'desa-erprama-1', LB = 44, TG = 30;
const LADANG = { x: 3, y: 12, w: 16, h: 11 }, PEN = { x: 12, y: 6, w: 8, h: 3 };
const ARAH = { atas: [0, -1], bawah: [0, 1], kiri: [-1, 0], kanan: [1, 0] };
const BANGUNAN = [
  { id: 'rumah', x: 3, y: 3, w: 5, h: 4, pintu: 5, dinding: '#e9cf9c', atap: '#c4512f', atap2: '#d9673d' }, { id: 'kandang', x: 13, y: 2, w: 6, h: 4, pintu: 16, dinding: '#b9764a', atap: '#6b4a35', atap2: '#805a41', papan: 'Kandang' },
  { id: 'ratmi', x: 28, y: 3, w: 6, h: 4, pintu: 31, dinding: '#f6e3b4', atap: '#2f7f9a', atap2: '#3f97b3', papan: 'Warung' }, { id: 'jaya', x: 37, y: 3, w: 6, h: 4, pintu: 40, dinding: '#c9b6a0', atap: '#4a5560', atap2: '#5d6a76', papan: 'Pandai Besi' },
  { id: 'bima', x: 25, y: 13, w: 6, h: 4, pintu: 27, dinding: '#e2a262', atap: '#8f3d2a', atap2: '#a84c36', papan: 'Ternak' }, { id: 'sekar', x: 36, y: 13, w: 6, h: 4, pintu: 39, dinding: '#f3f6f0', atap: '#2f8f83', atap2: '#3ba497', papan: 'Balai Obat' },
  { id: 'karsa', x: 30, y: 20, w: 6, h: 4, pintu: 33, dinding: '#c99c66', atap: '#7a5a2f', atap2: '#8f6d3c' }
];
const BENDA_PETA = [{ id: 'peti', x: 9, y: 6 }, { id: 'sumur', x: 2, y: 9 }, { id: 'palung', x: 20, y: 6 }, { id: 'papan', x: 36, y: 11 }];
const jalan = (x, y) => (y === 9 || y === 10) && x >= 4 && x <= 42 || (x === 33 || x === 34) && y > 8 && y < 26 || y === 17 && x > 25 && x < 41 || y === 24 && x > 30 && x < 36 || y > 6 && y < 9 && [5, 31, 40].includes(x) || y > 5 && y < 9 && x === 16;
const sungai = x => x === 22 || x === 23, ladang = (x, y) => x >= LADANG.x && x < LADANG.x + LADANG.w && y >= LADANG.y && y < LADANG.y + LADANG.h;
const kunci = (x, y) => x + ',' + y, padat = Array.from({ length: TG }, () => Array(LB).fill(0)), POHON = [];
for (let y = 0; y < TG; y++) for (let x = 0; x < LB; x++) if (sungai(x) && y !== 9 && y !== 10) padat[y][x] = 1;
for (const b of BANGUNAN) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) padat[y][x] = 2;
for (const b of BENDA_PETA) padat[b.y][b.x] = 3;
for (let y = 0; y < TG; y++) for (let x = 0; x < LB; x++) {
  const tepi = x < 1 || y < 1 || x > LB - 2 || y > TG - 2, dekat = BANGUNAN.some(b => x > b.x - 2 && x < b.x + b.w + 1 && y > b.y - 2 && y < b.y + b.h + 3);
  if (padat[y][x] || jalan(x, y) || ladang(x, y) || dekat && !tepi || y === 11 || x > 10 && x < 22 && y < 11 && !tepi) continue;
  if (acak(x, y) < (tepi ? .75 : .13)) { padat[y][x] = 4; POHON.push({ x, y, j: Math.floor(acak(x, y, 3) * 3) }); }
}
const NOL = () => ({ v: 1, uang: 300, hari: 0, menit: 360, cuaca: 'cerah', besok: 'cerah', tenaga: 100, rumah: 1, alat: { cangkul: 1, gembor: 1, sabit: 1, kapak: 1 }, tas: { b_kacang: 8, b_singkong: 4, lemper: 2 }, peti: {}, petak: {}, rintang: {}, tebang: {}, ternak: [], palung: 0, akrab: Object.fromEntries(Object.keys(WARGA).map(k => [k, { p: 0, bicara: -1, hadiah: -1, dapat: [] }])), stat: { cangkul: 0, tanam: 0, siram: 0, panen: 0, masak: 0, dapat: 0 }, tujuan: [], slot: 'cangkul', x: 5.5 * U, y: 7.75 * U, suara: true });
let s = NOL(), main = false, arah = 'bawah', langkah = 0, jalur = [], niat = null, waktu = 0, ayun = 0, percik = [], hewan = [], orang = {}, tanah = null, tanahMusim = -1;
const musim = (h = s.hari) => Math.floor(h / HARI_MUSIM) % 2, tenagaMaks = () => TENAGA_RUMAH[s.rumah - 1], hati = id => Math.min(10, Math.floor(s.akrab[id].p / 30));
const rp = n => Math.round(n).toLocaleString('id-ID'), punya = id => s.tas[id] || 0, buka8 = () => s.menit >= 480 && s.menit < 1080;
function tambah(id, n) { s.tas[id] = punya(id) + n; if (s.tas[id] <= 0) { delete s.tas[id]; if (s.slot === id) s.slot = 'cangkul'; } gambarAlat(); }

// Suara: dibuat langsung oleh browser, tanpa berkas audio.
let au = null, nada = 4;
function bunyi(f, l = .1, j = 'triangle', v = .12, ke = f) { if (!au || !s.suara) return; const o = au.createOscillator(), g = au.createGain(), t = au.currentTime; o.type = j; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + l); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g).connect(au.destination); o.start(t); o.stop(t + l); }
const SFX = { cangkul: () => bunyi(150, .12, 'square', .07, 60), siram: () => bunyi(900, .22, 'sine', .07, 380), potong: () => bunyi(500, .09, 'sawtooth', .05, 140), petik: () => { bunyi(520, .1); setTimeout(() => bunyi(780, .14), 80); }, uang: () => { bunyi(880, .08); setTimeout(() => bunyi(1320, .16), 70); }, tolak: () => bunyi(170, .14, 'square', .05), hore: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bunyi(f, .22), i * 110)) };
function nyalakan() { try { au ??= new (window.AudioContext || window.webkitAudioContext)(); au.resume(); } catch { } }
setInterval(() => { if (!main || !s.suara || document.hidden || Math.random() < .4) return; const N = [196, 220, 262, 294, 330, 392, 440, 523, 587]; nada = Math.max(0, Math.min(8, nada + Math.floor(Math.random() * 5) - 2)); bunyi(N[nada], 1.1, 'sine', .035); }, 520);

// Simpan dan muat
function rapikan(d) {
  if (!d || typeof d !== 'object' || d.v !== 1) return null; const n = NOL(), angka = (a, b) => Number.isFinite(a) && a >= 0 ? a : b;
  for (const k of ['uang', 'hari', 'menit', 'tenaga', 'palung', 'x', 'y']) n[k] = angka(d[k], n[k]); n.hari = Math.floor(n.hari); n.menit = Math.min(n.menit, 1439);
  n.rumah = [1, 2, 3].includes(d.rumah) ? d.rumah : 1; for (const k of ['cuaca', 'besok']) n[k] = d[k] === 'hujan' ? 'hujan' : 'cerah'; n.suara = d.suara !== false;
  for (const k in n.alat) if ([1, 2, 3].includes(d.alat?.[k])) n.alat[k] = d.alat[k]; for (const k in n.stat) n.stat[k] = angka(d.stat?.[k], 0);
  for (const w of ['tas', 'peti']) { n[w] = {}; for (const [k, v] of Object.entries(d[w] || {})) if (Object.hasOwn(BARANG, k) && v > 0 && Number.isFinite(v)) n[w][k] = Math.floor(v); }
  const petakSah = k => { const [x, y] = k.split(',').map(Number); return ladang(x, y) && kunci(x, y) === k; };
  for (const [k, p] of Object.entries(d.petak || {})) if (petakSah(k) && p) n.petak[k] = { b: Object.hasOwn(TANAMAN, p.b) ? p.b : null, u: angka(p.u, 0), a: !!p.a, l: !!p.l };
  for (const [k, r] of Object.entries(d.rintang || {})) if (petakSah(k) && Object.hasOwn(RINTANG, r)) n.rintang[k] = r;
  for (const [k, h] of Object.entries(d.tebang || {})) n.tebang[k] = angka(h, 0);
  if (Array.isArray(d.ternak)) n.ternak = d.ternak.filter(t => t && Object.hasOwn(TERNAK, t.j)).slice(0, MAKS_TERNAK).map(t => ({ j: t.j, nama: String(t.nama).slice(0, 20), p: angka(t.p, 0), elus: angka(t.elus, -1), n: angka(t.n, 0), siap: !!t.siap }));
  for (const k in n.akrab) { const a = d.akrab?.[k]; if (a) n.akrab[k] = { p: angka(a.p, 0), bicara: angka(a.bicara, -1), hadiah: angka(a.hadiah, -1), dapat: Array.isArray(a.dapat) ? a.dapat.filter(Number.isFinite) : [] }; }
  if (Array.isArray(d.tujuan)) n.tujuan = TUJUAN.map(t => t[0]).filter(t => d.tujuan.includes(t)); if (d.slot in ALAT || n.tas[d.slot]) n.slot = d.slot; return n;
}
function simpan() { if (!main) return; try { localStorage.setItem(KUNCI, JSON.stringify(s)); return true; } catch { return false; } }
function muat() { try { return rapikan(JSON.parse(localStorage.getItem(KUNCI))); } catch { return null; } }

// Antarmuka
function h(t, p, ...a) { const e = document.createElement(t); for (const [k, v] of Object.entries(p || {})) k in e ? e[k] = v : e.setAttribute(k, v); e.append(...a.flat().filter(x => x !== null && x !== undefined && x !== false)); return e; }
const dlg = $('dlg'); let isiFn = null;
function buka(judul, fn, wajah) { hentikan(); isiFn = fn; $('dj').textContent = judul; $('dw').hidden = !wajah; if (wajah) { const c = $('dw').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 104, 104); c.setTransform(2.9, 0, 0, 2.9, 52, 156); gOrang(c, 0, 0, 'bawah', 0, WARGA[wajah].rupa); } segar(); $('isi').scrollTop = 0; if (!dlg.open) dlg.showModal(); }
function segar() { if (isiFn) $('isi').replaceChildren(...[isiFn()].flat().filter(Boolean)); hud(); }
const tutup = () => dlg.close(), tombol = (t, f, k = '', mati = false) => h('button', { className: 't ' + k, onclick: f, disabled: mati }, t);
const baris = (id, nama, ket, ...k) => h('div', { className: 'br' }, typeof id === 'string' ? ikon(id) : id, h('div', null, h('b', null, nama), h('small', null, ket)), h('div', { className: 'k' }, k));
$('tutup').onclick = tutup; dlg.addEventListener('close', () => { isiFn = null; simpan(); });
function pesan(t, ms = 2600) { const e = h('div', null, t); $('pesan').append(e); while ($('pesan').children.length > 3) $('pesan').firstChild.remove(); setTimeout(() => e.remove(), ms); }
function hud() {
  const m = Math.floor(s.menit / 10) * 10; $('jam').textContent = String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); $('kal').textContent = `${MUSIM[musim()]} ${s.hari % HARI_MUSIM + 1}, tahun ${Math.floor(s.hari / HARI_MUSIM / 2) + 1}`;
  $('uang').textContent = 'Rp ' + rp(s.uang); $('cuaca').textContent = `Tenaga ${Math.round(s.tenaga)} · ${s.cuaca}`; const f = s.tenaga / tenagaMaks(); $('tenaga').style.width = f * 100 + '%'; $('tenaga').style.background = f < .25 ? '#ff7a5c' : '#7bd66b';
}
function gambarAlat() {
  const daftar = [...Object.keys(ALAT), ...Object.keys(TANAMAN).map(k => 'b_' + k).filter(punya)];
  $('alat').replaceChildren(...daftar.map(id => { const b = h('button', { title: BARANG[id]?.nama || ALAT[id].nama, onclick: () => { s.slot = id; gambarAlat(); b.blur(); } }, ikon(id), h('span', null, id in ALAT ? ALAT[id].nama : TANAMAN[BARANG[id].bibit].nama.split(' ')[0]), id in ALAT ? null : h('i', null, String(punya(id)))); b.setAttribute('aria-pressed', s.slot === id); return b; }));
  $('alat').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// Dialog permainan
function beli(id, n, harga) { if (s.uang < harga * n) { SFX.tolak(); return pesan('Uangmu belum cukup.'); } s.uang -= harga * n; tambah(id, n); SFX.uang(); segar(); }
const jualan = (id, ket) => baris(id, BARANG[id].nama, `Rp ${rp(BARANG[id].beli)} · ${ket}`, tombol('Beli 1', () => beli(id, 1, BARANG[id].beli), '', s.uang < BARANG[id].beli), tombol('5', () => beli(id, 5, BARANG[id].beli), 'p', s.uang < BARANG[id].beli * 5));
const TOKO = {
  ratmi: () => [h('p', null, `Bibit musim ${MUSIM[musim()].toLowerCase()}. Sisa ${HARI_MUSIM - s.hari % HARI_MUSIM} hari termasuk hari ini, sebelum tanaman yang salah musim layu.`), ...Object.entries(TANAMAN).filter(([, t]) => t.musim.includes(musim())).map(([k, t]) => jualan('b_' + k, `panen ${t.hari} hari${t.ulang ? `, lalu tiap ${t.ulang} hari` : ''}, jual Rp ${t.jual}`)), jualan('lemper', 'menambah 25 tenaga')],
  sekar: () => [h('p', null, 'Minum jamu saat tenagamu menipis di tengah hari.'), jualan('jamu', 'menambah 60 tenaga')],
  bima: () => [h('p', null, `Kandangmu berisi ${s.ternak.length} dari ${MAKS_TERNAK} ekor. Isi palung tiap hari agar mereka menghasilkan.`), ...Object.entries(TERNAK).map(([k, t]) => baris(t.hasil, t.nama, `Rp ${rp(t.harga)} · ${BARANG[t.hasil].nama.toLowerCase()} tiap ${t.tiap > 1 ? t.tiap + ' ' : ''}hari, makan ${t.pakan} pakan`, tombol('Beli', () => { s.uang -= t.harga; const nama = NAMA_TERNAK.find(n => !s.ternak.some(q => q.nama === n)); s.ternak.push({ j: k, nama, p: 0, elus: -1, n: 0, siap: false }); taruhHewan(); SFX.hore(); pesan(`${nama} si ${t.nama.toLowerCase()} sekarang tinggal di kandangmu.`); cek(); segar(); }, '', s.uang < t.harga || s.ternak.length >= MAKS_TERNAK))), jualan('pakan', 'untuk palung ternak')],
  jaya: () => [h('h3', null, 'Tingkatkan alat'), ...Object.entries(ALAT).map(([k, a]) => { const n = NAIK_ALAT[s.alat[k]]; return n ? baris(k, `${a.nama} tingkat ${s.alat[k] + 1}`, `Rp ${rp(n.uang)} dan ${n.kayu} kayu · ${n.ket}`, tombol('Tingkatkan', () => { bayar(n); s.alat[k]++; SFX.hore(); cek(); segar(); }, '', !sanggup(n))) : baris(k, a.nama, 'Sudah tingkat tertinggi'); }), h('h3', null, 'Perbaiki rumah'), NAIK_RUMAH[s.rumah] ? baris('kayu', `Rumah tingkat ${s.rumah + 1}`, `Rp ${rp(NAIK_RUMAH[s.rumah].uang)} dan ${NAIK_RUMAH[s.rumah].kayu} kayu · ${NAIK_RUMAH[s.rumah].ket}`, tombol('Bangun', () => { bayar(NAIK_RUMAH[s.rumah]); s.rumah++; SFX.hore(); cek(); segar(); }, '', !sanggup(NAIK_RUMAH[s.rumah]))) : h('p', null, 'Rumahmu sudah sempurna.'), h('h3', null, `Kayu (kamu punya ${punya('kayu')})`), jualan('kayu', 'atau tebang sendiri dengan kapak')]
};
const sanggup = n => s.uang >= n.uang && punya('kayu') >= n.kayu, bayar = n => { s.uang -= n.uang; tambah('kayu', -n.kayu); };
const NAMA_TOKO = { ratmi: 'Warung Bu Ratmi', jaya: 'Bengkel Pak Jaya', sekar: 'Balai Obat Sekar', bima: 'Peternakan Bima' };
function sayang(id, n) { const a = s.akrab[id]; a.p = Math.min(300, a.p + n); for (const [b, isi] of HADIAH_AKRAB[id]) if (hati(id) >= b && !a.dapat.includes(b)) { a.dapat.push(b); for (const [k, v] of Object.entries(isi)) k === 'uang' ? s.uang += v : tambah(k, v); SFX.hore(); pesan(`${WARGA[id].nama} memberimu ${Object.entries(isi).map(([k, v]) => k === 'uang' ? 'Rp ' + rp(v) : `${v} ${BARANG[k].nama.toLowerCase()}`).join(' dan ')} karena kalian makin akrab!`, 5000); } cek(); }
function bicara(id, kata) {
  const w = WARGA[id], a = s.akrab[id], n = 3 + (hati(id) >= 4) + (hati(id) >= 7); if (a.bicara !== s.hari) { a.bicara = s.hari; sayang(id, 6); }
  kata ??= w.kata[(s.hari + id.length) % n];
  buka(w.nama, () => [h('p', null, h('b', null, kata)), h('small', null, `${w.kerja} · keakraban ${hati(id)} dari 10`), h('div', { className: 'hati' }, h('i', { style: `width:${a.p / 3}%` })), h('div', { className: 'baris' }, TOKO[id] && buka8() ? tombol(id === 'jaya' ? 'Tingkatkan dan beli' : 'Belanja', () => buka(NAMA_TOKO[id], TOKO[id])) : null, tombol(a.hadiah === s.hari ? 'Sudah diberi hadiah hari ini' : 'Beri hadiah', () => pilihHadiah(id), 'p', a.hadiah === s.hari), tombol('Sampai nanti', tutup, 'p'))], id);
}
function pilihHadiah(id) {
  buka(`Hadiah untuk ${WARGA[id].nama}`, () => { const d = Object.keys(s.tas).filter(k => !BARANG[k].bibit && k !== 'pakan'); return d.length ? d.map(k => baris(k, BARANG[k].nama, `Punya ${punya(k)}`, tombol('Beri', () => { tambah(k, -1); s.akrab[id].hadiah = s.hari; const suka = WARGA[id].suka.includes(k); sayang(id, suka ? 24 : 8); SFX.petik(); bicara(id, suka ? `Wah, ${BARANG[k].nama.toLowerCase()}! Ini kesukaan saya. Terima kasih banyak!` : 'Terima kasih, kamu baik sekali.'); }))) : h('p', null, 'Belum ada yang bisa diberikan. Coba bawa hasil kebun atau masakan.'); }, id);
}
const makan = id => { if (s.tenaga >= tenagaMaks()) return pesan('Tenagamu masih penuh.'); s.tenaga = Math.min(tenagaMaks(), s.tenaga + BARANG[id].energi); tambah(id, -1); SFX.petik(); segar(); };
const dTas = () => buka('Isi tas', () => { const d = Object.keys(BARANG).filter(punya); return d.length ? d.map(k => baris(k, `${BARANG[k].nama} × ${punya(k)}`, BARANG[k].energi ? `Menambah ${BARANG[k].energi} tenaga · jual Rp ${rp(BARANG[k].jual)}` : BARANG[k].bibit ? `Musim ${TANAMAN[BARANG[k].bibit].musim.map(m => MUSIM[m].toLowerCase()).join(' dan ')}` : `Jual Rp ${rp(BARANG[k].jual)}`, BARANG[k].energi ? tombol('Makan', () => makan(k)) : null)) : h('p', null, 'Tasmu kosong.'); });
const dTujuan = () => buka('Tujuan', () => [h('p', null, 'Main sesukamu. Daftar ini memberi hadiah dan ide berikutnya.'), ...TUJUAN.map(([id, t, f, n, u]) => { const beres = s.tujuan.includes(id), e = h('div', { className: 'br' + (beres ? ' selesai' : ''), style: 'grid-template-columns:1fr auto' }, h('div', null, h('b', null, t), h('small', null, beres ? 'Selesai' : `${rp(Math.min(n, Math.floor(f(s))))} dari ${rp(n)}`)), h('b', null, 'Rp ' + rp(u))); return e; })]);
const PANDUAN = ['Pilih Cangkul, lalu olah tanah cokelat di selatan rumah.', 'Pilih bibit dan tanam di tanah yang sudah dicangkul.', 'Siram tiap hari dengan Gembor. Saat hujan, tanaman tersiram sendiri.', 'Panen, lalu masukkan ke peti jual di sebelah rumah. Uangnya datang besok pagi.', 'Tidur lewat pintu rumah sebelum tengah malam agar tidak pingsan.', 'Seberangi jembatan ke timur untuk ke desa. Toko buka pukul 08.00 sampai 18.00.'];
const dPanduan = () => buka('Cara bermain', () => [h('ol', { style: 'margin:0;padding-left:22px' }, PANDUAN.map(t => h('li', { style: 'margin-bottom:8px' }, t))), h('p', null, 'HP: ketuk tempat yang dituju, atau pakai stik dan tombol Aksi. Laptop: panah atau WASD untuk jalan, spasi atau E untuk aksi, angka 1 sampai 9 untuk memilih alat.'), h('div', { className: 'baris' }, tombol('Mulai', tutup))]);
const dLain = () => buka('Menu', () => [h('p', null, 'Permainan tersimpan otomatis di browser perangkat ini.'), h('div', { className: 'baris' }, tombol('Cara bermain', dPanduan), tombol(s.suara ? 'Matikan suara' : 'Nyalakan suara', () => { s.suara = !s.suara; nyalakan(); segar(); }, 'p'), tombol('Pindah ke perangkat lain', dPindah, 'p'), tombol('Mulai dari awal', () => yakin(), 'm'))]);
const yakin = () => buka('Mulai dari awal?', () => [h('p', null, 'Kebun yang tersimpan sekarang akan dihapus dan tidak bisa dikembalikan.'), h('div', { className: 'baris' }, tombol('Hapus dan mulai baru', () => { tutup(); mulai(NOL(), true); }, 'm'), tombol('Batal', tutup, 'p'))]);
const dPindah = () => buka('Pindah ke perangkat lain', () => { const a = h('textarea', { id: 'kode-simpan', value: btoa(JSON.stringify(s)), readOnly: true }), b = h('textarea', { id: 'kode-muat', placeholder: 'Tempel kode di sini' }); return [h('label', { htmlFor: 'kode-simpan' }, 'Salin kode ini, lalu tempel di perangkat lain.'), a, tombol('Salin kode', async () => { try { await navigator.clipboard.writeText(a.value); pesan('Kode tersalin.'); } catch { a.focus(); a.select(); pesan('Tekan lama lalu pilih Salin.'); } }), h('h3', null, h('label', { htmlFor: 'kode-muat' }, 'Muat dari kode')), b, tombol('Muat, ganti kebun di sini', () => { let d = null; try { d = rapikan(JSON.parse(atob(b.value.trim()))); } catch { } if (!d) return pesan('Kode tidak terbaca. Periksa lagi apakah tersalin utuh.'); tutup(); mulai(d); pesan('Kebun berhasil dimuat.'); }, 'm')]; });
const pindahBarang = (a, b, k, n) => { n = Math.min(n, s[a][k] || 0); if (a === 'tas') tambah(k, -n); else if (!(s.peti[k] -= n)) delete s.peti[k]; if (b === 'tas') tambah(k, n); else s.peti[k] = (s.peti[k] || 0) + n; SFX.petik(); segar(); };
const nilaiPeti = () => Object.entries(s.peti).reduce((t, [k, n]) => t + BARANG[k].jual * n, 0);
const dPeti = () => buka('Peti jual', () => { const d = Object.keys(BARANG).filter(k => punya(k)); return [h('p', null, `Barang di peti dijemput malam ini. Kamu akan menerima `, h('b', null, 'Rp ' + rp(nilaiPeti())), ' besok pagi.'), ...Object.keys(s.peti).map(k => baris(k, `${BARANG[k].nama} × ${s.peti[k]}`, 'Di dalam peti', tombol('Ambil lagi', () => pindahBarang('peti', 'tas', k, 1e9), 'p'))), h('h3', null, 'Dari tas'), ...(d.length ? d.map(k => baris(k, `${BARANG[k].nama} × ${punya(k)}`, `Rp ${rp(BARANG[k].jual)} per buah`, tombol('1', () => pindahBarang('tas', 'peti', k, 1), 'p'), tombol('Semua', () => pindahBarang('tas', 'peti', k, 1e9)))) : [h('p', null, 'Tasmu kosong.')])]; });
const dPapan = () => buka('Papan desa', () => [h('p', null, `Ramalan besok: `, h('b', null, s.besok), s.besok === 'hujan' ? '. Kebun tidak perlu disiram.' : '. Jangan lupa menyiram.'), h('p', null, `Musim ${MUSIM[1 - musim()].toLowerCase()} dimulai ${HARI_MUSIM - s.hari % HARI_MUSIM} hari lagi.`), h('h3', null, 'Kesukaan warga'), ...Object.entries(WARGA).map(([k, w]) => h('p', null, h('b', null, w.nama), `, ${w.kerja.toLowerCase()}: ${w.suka.map(b => BARANG[b].nama.toLowerCase()).join(', ')}. Keakraban ${hati(k)} dari 10.`))]);
const dKandang = () => buka('Kandang', () => [h('p', null, `Palung berisi ${s.palung} pakan. Kebutuhan malam ini ${butuhPakan()}.`), ...(s.ternak.length ? s.ternak.map(t => baris(TERNAK[t.j].hasil, `${t.nama}, ${TERNAK[t.j].nama.toLowerCase()}`, `Keakraban ${Math.min(10, Math.floor(t.p / 10))} dari 10 · ${t.siap ? 'hasil siap diambil' : t.elus === s.hari ? 'sudah dielus' : 'belum dielus hari ini'}`)) : [h('p', null, 'Masih kosong. Beli ternak pertamamu dari Bima di desa.')])]);
const butuhPakan = () => s.ternak.reduce((n, t) => n + TERNAK[t.j].pakan, 0);
const dRumah = () => buka('Rumahmu', () => [h('p', null, s.menit < 1080 ? 'Hari masih panjang. Yakin mau tidur sekarang?' : 'Hari yang bagus. Saatnya beristirahat.'), h('div', { className: 'baris' }, tombol('Tidur sampai pagi', () => tidur(false)), s.rumah > 1 ? tombol('Memasak', dMasak, 'p') : null, tombol('Kembali', tutup, 'p')), s.rumah < 2 ? h('p', { style: 'margin-top:14px' }, 'Pak Jaya bisa membangunkan dapur untuk memasak.') : null]);
const dMasak = () => buka('Dapur', () => Object.entries(BARANG).filter(([, b]) => b.resep).map(([k, b]) => baris(k, b.nama, `${Object.entries(b.resep).map(([r, n]) => `${n} ${BARANG[r].nama.toLowerCase()} (punya ${punya(r)})`).join(', ')} · ${b.energi} tenaga, jual Rp ${b.jual}`, tombol('Masak', () => { for (const [r, n] of Object.entries(b.resep)) tambah(r, -n); tambah(k, 1); s.stat.masak++; SFX.petik(); cek(); segar(); }, '', Object.entries(b.resep).some(([r, n]) => punya(r) < n)))));
function cek() { for (const [id, t, f, n, u] of TUJUAN) if (!s.tujuan.includes(id) && f(s) >= n) { s.tujuan.push(id); s.uang += u; SFX.hore(); pesan(`Tujuan tercapai: ${t}. Hadiah Rp ${rp(u)}!`, 4500); } }

// Pergantian hari
const undi = h0 => Math.random() < PELUANG_HUJAN[musim(h0)] ? 'hujan' : 'cerah';
function tidur(pingsan) {
  const dapat = nilaiPeti(), catatan = []; s.uang += dapat; s.stat.dapat += dapat; s.peti = {}; if (dapat) catatan.push(`Hasil peti jual: Rp ${rp(dapat)}.`);
  if (pingsan) { const r = Math.min(300, Math.floor(s.uang * .1)); s.uang -= r; catatan.unshift(`Kamu pingsan karena begadang. Sekar mengantarmu pulang${r ? ` dan biaya obatnya Rp ${rp(r)}` : ''}.`); }
  let lapar = 0; for (const t of s.ternak) { const k = TERNAK[t.j]; if (s.palung >= k.pakan) { s.palung -= k.pakan; t.p = Math.min(100, t.p + 1); if (!t.siap && ++t.n >= k.tiap) { t.siap = true; t.n = 0; } } else { lapar++; t.p = Math.max(0, t.p - 4); } }
  if (lapar) catatan.push(`${lapar} ternak tidak kebagian pakan, jadi tidak menghasilkan.`);
  const lama = musim(); s.hari++; s.cuaca = s.besok; s.besok = undi(s.hari + 1); let layu = 0;
  for (const [k, p] of Object.entries(s.petak)) { if (p.b && !p.l && p.a) p.u++; p.a = s.cuaca === 'hujan'; if (p.b && !p.l && !TANAMAN[p.b].musim.includes(musim())) { p.l = true; layu++; } if (!p.b && Math.random() < .15) delete s.petak[k]; }
  if (musim() !== lama) catatan.push(`Musim ${MUSIM[musim()].toLowerCase()} dimulai!`); if (layu) catatan.push(`${layu} tanaman layu karena salah musim. Bersihkan dengan sabit.`);
  for (let i = 0; i < 3; i++) tumbuhLiar(); s.menit = 360; s.tenaga = Math.round(tenagaMaks() * (pingsan ? .6 : 1)); s.x = 5.5 * U; s.y = 7.75 * U; arah = 'bawah'; siapkan(); cek(); simpan(); SFX.hore();
  catatan.push(s.cuaca === 'hujan' ? 'Hari ini hujan, kebunmu sudah tersiram.' : 'Hari ini cerah.'); buka(`${MUSIM[musim()]}, hari ke-${s.hari % HARI_MUSIM + 1}`, () => [...catatan.map(t => h('p', null, t)), h('div', { className: 'baris' }, tombol('Mulai hari', tutup))]);
}
function tumbuhLiar() { const x = LADANG.x + Math.floor(Math.random() * LADANG.w), y = LADANG.y + Math.floor(Math.random() * LADANG.h), k = kunci(x, y); if (!s.petak[k] && !s.rintang[k] && Math.floor(s.x / U) + ',' + Math.floor(s.y / U) !== k) s.rintang[k] = Math.random() < .65 ? 'rumput' : 'kayu'; }
function taruhHewan() { hewan = s.ternak.map((t, i) => hewan[i] || { x: (PEN.x + 1 + i % 6) * U, y: (PEN.y + 1 + i % 3 * .8) * U, tx: null, d: 1, t: i }); hewan.length = s.ternak.length; }
const pos = id => { let p = WARGA[id].jadwal[0]; for (const j of WARGA[id].jadwal) if (s.menit >= j[0] * 60) p = j; return p; };
function siapkan() { taruhHewan(); orang = Object.fromEntries(Object.keys(WARGA).map(id => { const p = pos(id); return [id, { x: (p[1] + .5) * U, y: (p[2] + .75) * U, ke: kunci(p[1], p[2]), jalur: [], arah: 'bawah', l: 0 }]; })); hentikan(); gambarAlat(); hud(); }
function mulai(d, baru) { s = d; if (baru) { for (let i = 0; i < 34; i++) tumbuhLiar(); s.besok = undi(1); } if (terhalang(s.x, s.y)) { s.x = 5.5 * U; s.y = 7.75 * U; } main = true; hewan = []; $('judul').hidden = true; $('hud').hidden = false; ukur(); siapkan(); simpan(); if (baru) dPanduan(); }

// Gerak dan jalur
const isiPadat = (x, y) => x < 0 || y < 0 || x >= LB || y >= TG || padat[y][x] || s.rintang[kunci(x, y)] === 'kayu', terhalang = (x, y) => [[-10, -8], [10, -8], [-10, 0], [10, 0]].some(([a, b]) => isiPadat(Math.floor((x + a) / U), Math.floor((y + b) / U)));
function cari(x0, y0, x1, y1) { // BFS; tujuan padat berarti berhenti di sebelahnya
  const sah = (x, y) => isiPadat(x1, y1) ? Math.abs(x - x1) + Math.abs(y - y1) === 1 : x === x1 && y === y1, dari = { [kunci(x0, y0)]: null }, q = [[x0, y0]];
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; if (sah(x, y)) { const j = []; let k = kunci(x, y); while (dari[k]) { j.unshift(k.split(',').map(Number)); k = dari[k]; } return j; } for (const [a, b] of Object.values(ARAH)) { const k = kunci(x + a, y + b); if (!(k in dari) && !isiPadat(x + a, y + b)) { dari[k] = kunci(x, y); q.push([x + a, y + b]); } } } return null;
}
const hadap = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'kiri' : 'kanan' : dy < 0 ? 'atas' : 'bawah';
function hentikan() { jalur = []; niat = null; tekan.clear(); stik = [0, 0]; $('stik').firstElementChild.style.transform = ''; }
const tekan = new Set(), TOMBOL = { arrowup: 'atas', w: 'atas', arrowdown: 'bawah', s: 'bawah', arrowleft: 'kiri', a: 'kiri', arrowright: 'kanan', d: 'kanan' }; let stik = [0, 0];

// Sasaran di depan pemain
const depan = () => { const [a, b] = ARAH[arah]; return [Math.floor(s.x / U) + a, Math.floor((s.y - 4) / U) + b]; };
function sasaran() {
  const [dx, dy] = ARAH[arah], fx = s.x + dx * 34, fy = s.y + dy * 34, dekat = (o, r) => Math.hypot(o.x - fx, o.y - fy) < r, [x, y] = depan(), k = kunci(x, y);
  for (const id in orang) if (dekat(orang[id], 32)) return { t: `Bicara dengan ${WARGA[id].nama}`, f: () => { orang[id].arah = hadap(s.x - orang[id].x, s.y - orang[id].y); bicara(id); } };
  const i = hewan.findIndex(o => dekat(o, 32)); if (i >= 0) { const t = s.ternak[i]; return { t: t.siap ? `Ambil ${BARANG[TERNAK[t.j].hasil].nama.toLowerCase()} dari ${t.nama}` : `Elus ${t.nama}`, f: () => { if (t.siap) { const n = t.p >= 60 ? 2 : 1; t.siap = false; tambah(TERNAK[t.j].hasil, n); SFX.petik(); pesan(`Dapat ${n} ${BARANG[TERNAK[t.j].hasil].nama.toLowerCase()}.`); } else if (t.elus !== s.hari) { t.elus = s.hari; t.p = Math.min(100, t.p + 5); SFX.petik(); pesan(`${t.nama} senang sekali!`); } else pesan(`${t.nama} sudah puas dielus hari ini.`); } }; }
  const b = BANGUNAN.find(b => x === b.pintu && y === b.y + b.h - 1 && dy < 0); if (b) { if (b.id === 'rumah') return { t: 'Masuk rumah', f: dRumah }; if (b.id === 'kandang') return { t: 'Lihat kandang', f: dKandang }; if (b.id === 'karsa') return { t: 'Ketuk rumah Mbah Karsa', f: () => pesan('Mbah Karsa lebih suka mengobrol di luar.') }; return { t: buka8() ? NAMA_TOKO[b.id] : 'Tutup, buka pukul 08.00 sampai 18.00', f: () => buka8() ? buka(NAMA_TOKO[b.id], TOKO[b.id]) : pesan('Toko ini buka pukul 08.00 sampai 18.00.') }; }
  const q = BENDA_PETA.find(b => b.x === x && b.y === y); if (q) return { peti: { t: 'Buka peti jual', f: dPeti }, papan: { t: 'Baca papan desa', f: dPapan }, sumur: { t: 'Minum air sumur', f: () => pesan('Segar! Airnya dingin dan jernih.') }, palung: { t: `Isi palung (${s.palung} pakan)`, f: () => { const n = Math.min(punya('pakan'), Math.max(0, butuhPakan() * 3 - s.palung)); if (!n) return pesan(!s.ternak.length ? 'Kamu belum punya ternak. Temui Bima di desa.' : punya('pakan') ? 'Palung sudah penuh untuk tiga hari.' : 'Tidak ada pakan. Sabit rumput atau beli dari Bima.'); s.palung += n; tambah('pakan', -n); SFX.petik(); pesan(`${n} pakan masuk ke palung.`); } } }[q.id];
  if (POHON.some(p => p.x === x && p.y === y)) return s.slot !== 'kapak' ? null : s.tebang[k] === s.hari ? { t: 'Dahan sudah ditebang hari ini', f: SFX.tolak } : { t: 'Tebang dahan', f: () => pakai('kapak') && (s.tebang[k] = s.hari, tambah('kayu', 1), SFX.cangkul(), serpih(x, y, '#8a5936'), pesan('Dapat 1 kayu.')) };
  const p = s.petak[k]; if (p?.b && !p.l && p.u >= TANAMAN[p.b].hari) return { t: `Panen ${TANAMAN[p.b].nama.toLowerCase()}`, f: () => { const t = TANAMAN[p.b]; tambah(p.b, 1); s.stat.panen++; if (t.ulang) p.u = t.hari - t.ulang; else { p.b = null; p.u = 0; } SFX.petik(); serpih(x, y, '#ffd54a'); cek(); } };
  if (!ladang(x, y)) return null; const r = s.rintang[k];
  if (s.slot in ALAT) return { t: r && s.slot !== (r === 'kayu' ? 'kapak' : 'sabit') ? `Pakai ${r === 'kayu' ? 'kapak' : 'sabit'} untuk membersihkan` : p?.l ? 'Pakai sabit untuk membersihkan' : { cangkul: p ? null : 'Cangkul tanah', gembor: p && !p.a ? 'Siram' : p ? 'Sudah basah' : null, sabit: r ? 'Sabit rumput' : null, kapak: r ? 'Belah kayu' : null }[s.slot], f: () => garap(x, y) };
  return { t: p && !p.b ? `Tanam ${BARANG[s.slot].nama.slice(6)}` : !p ? 'Cangkul dulu tanahnya' : null, f: () => { const t = BARANG[s.slot].bibit; if (!p) { SFX.tolak(); return pesan('Cangkul dulu tanahnya.'); } if (p.b) return; if (!TANAMAN[t].musim.includes(musim())) { SFX.tolak(); return pesan(`${TANAMAN[t].nama} tidak tumbuh di musim ${MUSIM[musim()].toLowerCase()}.`); } p.b = t; p.u = 0; s.stat.tanam++; SFX.petik(); tambah('b_' + t, -1); cek(); } };
}
function pakai(a) { if (s.tenaga < ALAT[a].energi) { SFX.tolak(); pesan('Kamu kelelahan. Makan sesuatu dari tas atau pulang tidur.'); return false; } s.tenaga -= ALAT[a].energi; ayun = .25; return true; }
function garap(x, y) {
  const a = s.slot, n = s.alat[a], [dx, dy] = ARAH[arah], kena = [];
  for (let i = 0; i < (n > 1 ? 3 : 1); i++) for (let j = n > 2 ? -1 : 0; j <= (n > 2 ? 1 : 0); j++) { const px = x + dx * i + dy * j, py = y + dy * i + dx * j, k = kunci(px, py), p = s.petak[k], r = s.rintang[k]; if (ladang(px, py) && { cangkul: !p && !r, gembor: p && !p.a, sabit: r === 'rumput' || p?.l, kapak: r === 'kayu' }[a]) kena.push([px, py, k, p]); }
  if (!kena.length || !pakai(a)) return; let dapat = 0;
  for (const [px, py, k, p] of kena) { if (a === 'cangkul') { s.petak[k] = { b: null, u: 0, a: s.cuaca === 'hujan', l: false }; s.stat.cangkul++; serpih(px, py, '#8a5a36'); } if (a === 'gembor') { p.a = true; if (p.b) s.stat.siram++; serpih(px, py, '#8fd8f0'); } if (a === 'sabit') { if (p?.l) { p.b = null; p.l = false; p.u = 0; } else { delete s.rintang[k]; dapat++; } serpih(px, py, '#5fb04e'); } if (a === 'kapak') { delete s.rintang[k]; dapat += 2; serpih(px, py, '#c98a4a'); } }
  SFX[{ cangkul: 'cangkul', gembor: 'siram', sabit: 'potong', kapak: 'cangkul' }[a]](); if (dapat) { const b = a === 'kapak' ? 'kayu' : 'pakan'; tambah(b, dapat); pesan(`Dapat ${dapat} ${BARANG[b].nama.toLowerCase()}.`); } cek();
}
function serpih(x, y, f) { for (let i = 0; i < 9; i++) percik.push({ x: (x + .5) * U, y: (y + .6) * U, vx: (Math.random() - .5) * 130, vy: -60 - Math.random() * 90, t: .5, f }); }
function aksi() { if (!main || dlg.open) return; const a = sasaran(); if (a) { a.f(); hud(); } }

// Masukan
addEventListener('keydown', e => { if (!main || dlg.open || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (TOMBOL[k]) { tekan.add(TOMBOL[k]); jalur = []; niat = null; e.preventDefault(); } else if (k === ' ' && e.target.tagName !== 'BUTTON' || k === 'e') { e.preventDefault(); nyalakan(); if (!e.repeat || s.slot in ALAT) aksi(); } else if (k >= '1' && k <= '9') $('alat').children[k - 1]?.click(); else if (k === 'i' || k === 'b') dTas(); });
addEventListener('keyup', e => tekan.delete(TOMBOL[e.key.toLowerCase()])); addEventListener('blur', () => tekan.clear());
const layar = $('layar'), g2 = layar.getContext('2d'); let W = 0, H = 0, D = 1, Z = 1, kx = 0, ky = 0;
layar.addEventListener('pointerdown', e => {
  if (!main || dlg.open) return; nyalakan(); let x = Math.floor((e.clientX / Z + kx) / U), y = Math.floor((e.clientY / Z + ky) / U); if (x < 0 || y < 0 || x >= LB || y >= TG) return; const wx = e.clientX / Z + kx, wy = e.clientY / Z + ky;
  const o = [...Object.values(orang), ...hewan].find(o => Math.abs(o.x - wx) < 24 && wy < o.y + 8 && wy > o.y - 56), b = !o && BANGUNAN.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); if (o) { x = Math.floor(o.x / U); y = Math.floor((o.y - 4) / U); } if (b) { x = b.pintu; y = b.y + b.h - 1; }
  const x0 = Math.floor(s.x / U), y0 = Math.floor((s.y - 4) / U), j = cari(x0, y0, x, y); if (!j) return pesan('Tidak ada jalan ke sana.'); const guna = o || isiPadat(x, y) || ladang(x, y); if (guna && !isiPadat(x, y) && j.length) j.pop(); jalur = j; niat = guna && (x !== x0 || y !== y0) ? { x, y, o } : null;
});
$('aksi').onclick = e => { nyalakan(); aksi(); e.currentTarget.blur(); }; $('b-tas').onclick = dTas; $('b-tujuan').onclick = dTujuan; $('b-lain').onclick = dLain;
{ const e = $('stik'), geser = v => { const r = e.getBoundingClientRect(); let a = v.clientX - r.left - r.width / 2, b = v.clientY - r.top - r.height / 2; const l = Math.hypot(a, b) || 1, m = Math.min(l, 38); a *= m / l; b *= m / l; e.firstElementChild.style.transform = `translate(${a}px,${b}px)`; stik = m < 9 ? [0, 0] : [a / 38, b / 38]; jalur = []; niat = null; }, lepas = () => { stik = [0, 0]; e.firstElementChild.style.transform = ''; }; e.onpointerdown = v => { nyalakan(); e.setPointerCapture(v.pointerId); geser(v); }; e.onpointermove = v => e.hasPointerCapture(v.pointerId) && geser(v); e.onpointerup = e.onpointercancel = lepas; }

// Pembaruan tiap bingkai
function ikuti(o, j, v) { const [x, y] = j[0], tx = (x + .5) * U, ty = (y + .75) * U, a = tx - o.x, b = ty - o.y, l = Math.hypot(a, b); if (l <= v) { o.x = tx; o.y = ty; j.shift(); return null; } o.x += a / l * v; o.y += b / l * v; return hadap(a, b); }
function maju(dt) {
  s.menit += dt * 2; if (s.menit >= 1440) return tidur(true); let dx = stik[0] + tekan.has('kanan') - tekan.has('kiri'), dy = stik[1] + tekan.has('bawah') - tekan.has('atas'); const l = Math.hypot(dx, dy), v = 190 * dt;
  if (l) { if (l > 1) { dx /= l; dy /= l; } arah = hadap(dx, dy); if (!terhalang(s.x + dx * v, s.y)) s.x += dx * v; if (!terhalang(s.x, s.y + dy * v)) s.y += dy * v; langkah += dt * 12; }
  else if (jalur.length) { arah = ikuti(s, jalur, v) || arah; langkah += dt * 12; } else { langkah = 0; if (niat) { const n = niat; niat = null; arah = n.o ? hadap(n.o.x - s.x, n.o.y - s.y) : hadap((n.x + .5) * U - s.x, (n.y + .75) * U - s.y); aksi(); } }
  for (const id in orang) { const o = orang[id], p = pos(id), k = kunci(p[1], p[2]); if (o.ke !== k) { o.ke = k; o.jalur = cari(Math.floor(o.x / U), Math.floor((o.y - 4) / U), p[1], p[2]) || []; } if (o.jalur.length) { if (Math.hypot(o.x - s.x, o.y - s.y) > 40 || langkah) { o.arah = ikuti(o, o.jalur, 70 * dt) || o.arah; o.l += dt * 8; } else o.l = 0; } else o.l = 0; }
  for (const o of hewan) { o.t += dt * 3; if (o.tx === null) { if (Math.random() < dt * .3) { o.tx = (PEN.x + .6 + Math.random() * (PEN.w - 1.2)) * U; o.ty = (PEN.y + .7 + Math.random() * (PEN.h - 1)) * U; } } else { const a = o.tx - o.x, b = o.ty - o.y, m = Math.hypot(a, b), w = 26 * dt; if (m <= w) o.tx = null; else { o.x += a / m * w; o.y += b / m * w; o.d = a < 0 ? -1 : 1; } } }
}
function gambarTanah() {
  const e = tanah = document.createElement('canvas'), q = 1.5; e.width = LB * U * q; e.height = TG * U * q; const c = e.getContext('2d'), hj = tanahMusim = musim(); c.scale(q, q); const R = hj ? ['#55b05c', '#4ca454', '#6cc06a'] : ['#8dbb52', '#82b04a', '#a3cb63'];
  c.fillStyle = R[0]; c.fillRect(0, 0, LB * U, TG * U); for (let i = 0; i < 260; i++) oval(c, acak(i, 1) * LB * U, acak(i, 2) * TG * U, 30 + acak(i, 3) * 60, 16 + acak(i, 4) * 26, R[1 + i % 2] + '66');
  for (let i = 0; i < 900; i++) { const x = acak(i, 5) * LB * U, y = acak(i, 6) * TG * U; for (const a of [-1.9, -1.57, -1.2]) daun(c, x, y, 7, a, R[1], .2); } const F = ['#fff', '#ffd54a', '#f28ba0']; for (let i = 0; i < 170; i++) { const x = acak(i, 7) * LB * U, y = acak(i, 8) * TG * U; for (let n = 0; n < 5; n++) oval(c, x + Math.cos(n * 1.257) * 3, y + Math.sin(n * 1.257) * 3, 2, 2, F[i % 3]); oval(c, x, y, 1.5, 1.5, '#c8781e'); }
  for (const [f, m] of [['#b98f58', 5], ['#e2bd82', 0]]) for (let y = 0; y < TG; y++) for (let x = 0; x < LB; x++) if (jalan(x, y)) bulat(c, x * U - m - 3, y * U - m - 3, U + m * 2 + 6, U + m * 2 + 6, 14, f); for (let i = 0; i < 700; i++) { const x = acak(i, 9) * LB, y = acak(i, 10) * TG; if (jalan(Math.floor(x), Math.floor(y))) oval(c, x * U, y * U, 3.4, 2.2, i % 2 ? '#cda56a' : '#f0d3a0'); }
  bulat(c, 22 * U - 14, -20, 2 * U + 28, TG * U + 40, 0, '#d9bd84'); bulat(c, 22 * U - 7, -20, 2 * U + 14, TG * U + 40, 0, '#2f86a6'); bulat(c, 22 * U, -20, 2 * U, TG * U + 40, 0, '#42a5c4');
  c.fillStyle = '#17506688'; c.fillRect(22 * U - 7, 11 * U, 2 * U + 14, 14); for (let i = 0; i < 9; i++) bulat(c, 22 * U - 18 + i * 14.8, 9 * U - 4, 13, 2 * U + 6, 2, i % 2 ? '#b5753f' : '#a56835'); for (const y of [9 * U - 8, 11 * U - 4]) bulat(c, 22 * U - 22, y, 2 * U + 44, 9, 4, '#6b4023');
  const L = LADANG; bulat(c, L.x * U - 8, L.y * U - 8, L.w * U + 16, L.h * U + 16, 14, '#8f6a3c'); bulat(c, L.x * U - 3, L.y * U - 3, L.w * U + 6, L.h * U + 6, 10, '#c4935a'); for (let i = 0; i < 420; i++) oval(c, (L.x + acak(i, 11) * L.w) * U, (L.y + acak(i, 12) * L.h) * U, 4 + acak(i, 13) * 5, 2.4, i % 2 ? '#b48249' : '#d3a56b'); bulat(c, PEN.x * U, PEN.y * U, PEN.w * U, PEN.h * U - 4, 16, '#d8c27a88');
}
function ukur() { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2); layar.width = W * D; layar.height = H * D; Z = Math.max(.75, Math.min(1.8, W / (9.5 * U), H / (12 * U))); if (!main) gPoster($('poster')); }
addEventListener('resize', ukur); const tenang = matchMedia('(prefers-reduced-motion:reduce)');
function gambar() {
  const c = g2, t = tenang.matches ? 0 : waktu, malam = s.menit > 1095, batas = (p, l, m, a, b) => l >= m + a + b ? (m - l) / 2 : Math.max(-a, Math.min(m + b - l, p)); if (tanahMusim !== musim()) gambarTanah(); kx = batas(s.x - W / Z / 2, W / Z, LB * U, 0, 0); ky = batas(s.y - 20 - H / Z / 2, H / Z, TG * U, 40, 90);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2e7a4b'; c.fillRect(0, 0, layar.width, layar.height); c.setTransform(D * Z, 0, 0, D * Z, -kx * D * Z, -ky * D * Z); c.drawImage(tanah, 0, 0, LB * U, TG * U);
  const x0 = kx - 80, x1 = kx + W / Z + 80, y0 = ky - 20, y1 = ky + H / Z + 130, tampak = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
  for (let i = 0; i < 46; i++) { const y = (i * 97 + t * 34) % (TG * U), x = 22 * U + 10 + acak(i, 20) * 66; if (y < 9 * U - 16 || y > 11 * U + 12) garis(c, '#a5e0ee', 2.5, x, y, x + 8 + acak(i, 21) * 10, y); }
  const antre = [];
  for (const [k, p] of Object.entries(s.petak)) { const [x, y] = k.split(',').map(Number), a = x * U, b = y * U; if (!tampak(a, b)) continue; bulat(c, a + 1, b + 1, U - 2, U - 2, 8, p.a ? '#5b3a24' : '#8a5a36'); for (let i = 0; i < 3; i++) { bulat(c, a + 5, b + 7 + i * 14, U - 10, 8, 4, p.a ? '#6f4930' : '#a26f46'); } if (p.b) { const n = TANAMAN[p.b].hari, th = p.u >= n ? 3 : p.u >= n * .45 ? 2 : p.u > 0 ? 1 : 0; antre.push([b + 40, () => p.l ? gLayu(c, a + 24, b + 40) : gTanaman(c, p.b, th, a + 24, b + 42, t)]); } }
  for (const [k, r] of Object.entries(s.rintang)) { const [x, y] = k.split(',').map(Number); if (tampak(x * U, y * U)) antre.push([y * U + 40, () => RINTANG[r](c, x * U + 24, y * U + 42)]); }
  const a = !dlg.open && sasaran(), [fx, fy] = depan(); if (a && ladang(fx, fy)) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.roundRect(fx * U + 2, fy * U + 2, U - 4, U - 4, 9); c.stroke(); } const pt = a?.t || ''; if ($('petunjuk').textContent !== pt) $('petunjuk').textContent = pt;
  for (const p of POHON) if (tampak(p.x * U, p.y * U)) antre.push([(p.y + 1) * U - 6, () => gPohon(c, (p.x + .5) * U, (p.y + 1) * U - 4, p.j, t)]); for (const b of BANGUNAN) antre.push([(b.y + b.h) * U - 6, () => gBangunan(c, { ...b, pintu: b.pintu }, malam)]); for (const b of BENDA_PETA) antre.push([(b.y + 1) * U - 6, () => BENDA[b.id](c, (b.x + .5) * U, (b.y + 1) * U - 2, s.palung)]);
  hewan.forEach((o, i) => antre.push([o.y, () => gTernak(c, s.ternak[i].j, o.x, o.y, o.d, tenang.matches ? 0 : o.t, s.ternak[i].siap)])); for (const id in orang) { const o = orang[id]; antre.push([o.y, () => gOrang(c, o.x, o.y, o.arah, o.l, WARGA[id].rupa)]); }
  antre.push([s.y, () => { gOrang(c, s.x, s.y, arah, langkah, PEMAIN, true); if (ayun > 0 && s.slot in ALAT) { const [dx, dy] = ARAH[arah]; c.save(); c.translate(s.x + dx * 18, s.y - 20 + dy * 12); c.scale(dx < 0 ? -.8 : .8, .8); c.rotate(.9 - ayun * 6); c.translate(-14, -40); gBarang(c, s.slot); c.restore(); } }]);
  antre.sort((p, q) => p[0] - q[0]).forEach(q => q[1]()); for (const p of percik) oval(c, p.x, p.y, 3, 3, p.f);
  if (s.cuaca === 'hujan') { c.fillStyle = '#1d4a6630'; c.fillRect(kx, ky, W / Z, H / Z); c.strokeStyle = '#d8f1ffaa'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 130; i++) { const x = kx + (acak(i, 1) * W / Z * 1.2 - t * 120 % (W / Z) + W / Z) % (W / Z), y = ky + (acak(i, 2) * H / Z + t * 620) % (H / Z); c.moveTo(x, y); c.lineTo(x - 4, y + 15); } c.stroke(); }
  const j = s.menit / 60, gelap = Math.max(0, Math.min(1, (j - 17.5) / 2.5)); if (j > 16 && gelap < 1) { c.fillStyle = `rgba(255,140,50,${.16 * Math.min(1, (j - 16) / 1.5) * (1 - gelap)})`; c.fillRect(kx, ky, W / Z, H / Z); } if (gelap) { c.fillStyle = `rgba(14,26,72,${.5 * gelap})`; c.fillRect(kx, ky, W / Z, H / Z); c.globalCompositeOperation = 'lighter'; for (const [x, y, r] of [...BANGUNAN.map(b => [(b.pintu + .5) * U, (b.y + b.h) * U - 14, 120]), [s.x, s.y - 20, 100]]) { const q = c.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, `rgba(255,190,90,${.4 * gelap})`); q.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } c.globalCompositeOperation = 'source-over'; }
}
let lalu = 0, tSimpan = 0, tHud = 0;
function bingkai(n) { const dt = Math.min(.05, (n - lalu) / 1000); lalu = n; if (main) { waktu += dt; ayun = Math.max(0, ayun - dt); for (const p of percik) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; } percik = percik.filter(p => p.t > 0); if (!dlg.open) { maju(dt); if ((tHud += dt) > .25) { tHud = 0; hud(); } if ((tSimpan += dt) > 10) { tSimpan = 0; simpan(); } } gambar(); } requestAnimationFrame(bingkai); }
addEventListener('pagehide', simpan); document.addEventListener('visibilitychange', () => document.hidden && simpan());
function awal(d) { ukur(); document.fonts?.ready.then(ukur); const ada = muat(), panas = rapikan(d?.s); $('lanjut').hidden = !ada; if (ada) $('baru').className = 't p'; $('lanjut').onclick = () => { nyalakan(); mulai(muat() || NOL()); }; $('baru').onclick = () => { nyalakan(); ada ? yakin() : mulai(NOL(), true); }; if (panas) mulai(panas); requestAnimationFrame(bingkai); }
const hot = window.claude?.hot; hot?.snapshot(() => main ? { s } : {}); hot?.ready ? hot.ready(awal) : awal(hot?.data);
