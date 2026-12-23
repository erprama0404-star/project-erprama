// Isi permainan: ubah angka dan teks di sini untuk menyeimbangkan game.
const HARI_MUSIM = 20, MUSIM = ['Kemarau', 'Hujan'], PELUANG_HUJAN = [.12, .55];
// musim: 0 kemarau, 1 hujan. ulang: hari sampai panen berikutnya.
const TANAMAN = {
  kacang: { nama: 'Kacang tanah', bibit: 25, jual: 60, hari: 4, musim: [0] },
  cabai: { nama: 'Cabai', bibit: 80, jual: 55, hari: 6, musim: [0], ulang: 2 },
  jagung: { nama: 'Jagung', bibit: 50, jual: 125, hari: 7, musim: [0] },
  semangka: { nama: 'Semangka', bibit: 100, jual: 290, hari: 10, musim: [0] },
  kangkung: { nama: 'Kangkung', bibit: 20, jual: 48, hari: 3, musim: [1] },
  padi: { nama: 'Padi', bibit: 40, jual: 115, hari: 7, musim: [1] },
  terong: { nama: 'Terong', bibit: 90, jual: 60, hari: 6, musim: [1], ulang: 2 },
  singkong: { nama: 'Singkong', bibit: 30, jual: 85, hari: 6, musim: [0, 1] }
};
const BARANG = {
  telur: { nama: 'Telur', jual: 50, energi: 10 }, susukambing: { nama: 'Susu kambing', jual: 95, energi: 15 }, sususapi: { nama: 'Susu sapi', jual: 150, energi: 20 },
  kayu: { nama: 'Kayu', jual: 15, beli: 40 }, pakan: { nama: 'Pakan', jual: 2, beli: 10 },
  jamu: { nama: 'Jamu', jual: 40, beli: 90, energi: 60 }, lemper: { nama: 'Lemper', jual: 20, beli: 45, energi: 25 },
  jagungbakar: { nama: 'Jagung bakar', jual: 170, energi: 40, resep: { jagung: 1 } },
  tumis: { nama: 'Tumis kangkung', jual: 130, energi: 35, resep: { kangkung: 2 } },
  getuk: { nama: 'Getuk', jual: 215, energi: 45, resep: { singkong: 2 } },
  nasigoreng: { nama: 'Nasi goreng', jual: 270, energi: 80, resep: { padi: 1, telur: 1, cabai: 1 } }
};
for (const [k, t] of Object.entries(TANAMAN)) { BARANG[k] = { nama: t.nama, jual: t.jual, energi: k === 'semangka' ? 30 : 8 }; BARANG['b_' + k] = { nama: 'Bibit ' + t.nama.toLowerCase(), jual: Math.floor(t.bibit / 4), beli: t.bibit, bibit: k }; }
const TERNAK = {
  ayam: { nama: 'Ayam', harga: 400, hasil: 'telur', tiap: 1, pakan: 1 }, kambing: { nama: 'Kambing', harga: 1200, hasil: 'susukambing', tiap: 2, pakan: 1 }, sapi: { nama: 'Sapi', harga: 2500, hasil: 'sususapi', tiap: 1, pakan: 2 }
};
const NAMA_TERNAK = ['Cempluk', 'Mendung', 'Klepon', 'Bintik', 'Kunyit', 'Mega', 'Tempe', 'Lurik', 'Santan', 'Pelangi'];
const ALAT = { cangkul: { nama: 'Cangkul', energi: 3 }, gembor: { nama: 'Gembor', energi: 2 }, sabit: { nama: 'Sabit', energi: 1 }, kapak: { nama: 'Kapak', energi: 5 } };
const NAIK_ALAT = [null, { uang: 900, kayu: 5, ket: 'menjangkau 3 petak sebaris' }, { uang: 2800, kayu: 15, ket: 'menjangkau 9 petak sekaligus' }];
const NAIK_RUMAH = [null, { uang: 2000, kayu: 20, ket: 'dapur untuk memasak, tenaga menjadi 140' }, { uang: 6500, kayu: 40, ket: 'kamar nyaman, tenaga menjadi 190' }];
const TENAGA_RUMAH = [100, 140, 190], MAKS_TERNAK = 6;
// Warga. jadwal: [jam mulai, x, y]. suka: hadiah kesukaan.
const WARGA = {
  ratmi: { nama: 'Bu Ratmi', kerja: 'Pemilik warung', suka: ['telur', 'nasigoreng', 'terong'], rupa: { kulit: '#c98d62', baju: '#d8445a', bawah: '#5a2a55', rambut: '#2c1d1a', gaya: 'sanggul' }, jadwal: [[6, 31, 8], [12, 34, 12], [14, 30, 7], [19, 32, 9]],
    kata: ['Warung saya buka jam delapan sampai jam enam sore. Bibitnya segar semua!', 'Kalau hujan, cucian saya tidak kering-kering. Tapi kangkungmu pasti senang.', 'Kakekmu dulu selalu datang paling pagi. Kamu mirip dia.', 'Saya sedang mencoba resep nasi goreng baru. Rahasianya di telur kampung.', 'Kamu sudah seperti keponakan saya sendiri. Makan yang banyak, ya.'] },
  jaya: { nama: 'Pak Jaya', kerja: 'Pandai besi dan tukang', suka: ['kacang', 'singkong', 'getuk'], rupa: { kulit: '#a86d45', baju: '#3f5f8a', bawah: '#39424f', rambut: '#55504c', gaya: 'peci' }, jadwal: [[6, 40, 8], [12, 35, 13], [14, 38, 7], [18, 36, 9]],
    kata: ['Bawa kayu dan uang, nanti alatmu saya buat lebih hebat.', 'Besi harus dipukul selagi panas. Kebun juga begitu, jangan ditunda.', 'Cangkul yang bagus itu separuh pekerjaan. Separuhnya lagi sarapan.', 'Saya yang membangun jembatan itu bersama kakekmu. Masih kokoh, kan?', 'Jarang saya bilang begini, tapi hasil kerjamu bikin saya bangga.'] },
  sekar: { nama: 'Sekar', kerja: 'Mantri desa', suka: ['semangka', 'kangkung', 'tumis'], rupa: { kulit: '#d9a074', baju: '#e8f3f1', bawah: '#2f8f83', rambut: '#22201f', gaya: 'panjang' }, jadwal: [[6, 39, 18], [11, 24, 10], [14, 37, 18], [18, 34, 17]],
    kata: ['Jangan bekerja sampai pingsan. Kalau tenagamu habis, makan atau pulang tidur.', 'Aku suka duduk dekat jembatan saat siang. Suara airnya menenangkan.', 'Jamu di tempatku pahit, tapi manjur. Percaya deh.', 'Dulu aku ingin tinggal di kota. Sekarang aku tidak bisa membayangkan pergi dari sini.', 'Desa ini terasa lebih hidup sejak kamu datang.'] },
  bima: { nama: 'Bima', kerja: 'Peternak muda', suka: ['jagung', 'jagungbakar', 'lemper'], rupa: { kulit: '#b97b50', baju: '#f0a83a', bawah: '#6b4a2f', rambut: '#1f1a18', gaya: 'pendek' }, jadwal: [[6, 27, 18], [10, 20, 9], [13, 29, 18], [18, 31, 17]],
    kata: ['Ternak itu gampang: beri pakan tiap hari dan elus sebentar.', 'Rumput yang kamu sabit bisa jadi pakan. Hemat, kan?', 'Ayamku ada yang mengira dirinya kucing. Tidurnya di atap.', 'Aku mau punya peternakan paling bahagia, bukan paling besar.', 'Kalau kamu butuh bantuan, tinggal teriak. Suaraku lebih keras dari sapi.'] },
  karsa: { nama: 'Mbah Karsa', kerja: 'Tetua desa', suka: ['padi', 'susukambing', 'getuk'], rupa: { kulit: '#a9714a', baju: '#6b4b34', bawah: '#8d6a43', rambut: '#eeeae4', gaya: 'blangkon' }, jadwal: [[6, 33, 25], [9, 32, 18], [12, 33, 25], [16, 25, 9], [19, 33, 25]],
    kata: ['Langit sebelah barat itu jujur. Lihat papan desa untuk ramalan besok.', 'Tanah kakekmu tidak pernah malas. Hanya menunggu.', 'Musim berganti setiap dua puluh hari. Tanaman yang salah musim akan layu.', 'Dulu di sini ramai sekali saat panen padi. Kami menumbuk lesung sampai malam.', 'Kakekmu pasti tersenyum melihat kebun ini sekarang.'] }
};
const HADIAH_AKRAB = { ratmi: [[3, { b_singkong: 5 }], [6, { lemper: 6 }], [10, { uang: 3000 }]], jaya: [[3, { kayu: 10 }], [6, { kayu: 20 }], [10, { uang: 3000 }]], sekar: [[3, { jamu: 3 }], [6, { jamu: 6 }], [10, { uang: 3000 }]], bima: [[3, { pakan: 25 }], [6, { pakan: 60 }], [10, { uang: 3000 }]], karsa: [[3, { b_padi: 6, b_jagung: 6 }], [6, { b_semangka: 6, b_terong: 6 }], [10, { uang: 3000 }]] };
const TUJUAN = [
  ['cangkul', 'Cangkul 6 petak tanah', s => s.stat.cangkul, 6, 50], ['tanam', 'Tanam 6 bibit', s => s.stat.tanam, 6, 50], ['siram', 'Siram tanaman 10 kali', s => s.stat.siram, 10, 80],
  ['kenal', 'Sapa kelima warga', s => Object.values(s.akrab).filter(a => a.p > 0).length, 5, 150], ['panen', 'Panen 10 hasil kebun', s => s.stat.panen, 10, 200], ['ternak', 'Pelihara seekor ternak', s => s.ternak.length, 1, 150],
  ['alat', 'Tingkatkan satu alat', s => Object.values(s.alat).reduce((a, b) => a + b, 0) - 4, 1, 300], ['teman', 'Capai 3 hati dengan seorang warga', s => Math.max(...Object.values(s.akrab).map(a => a.p / 30), 0), 3, 300], ['rumah', 'Bangun dapur di rumah', s => s.rumah - 1, 1, 500], ['masak', 'Masak 3 hidangan', s => s.stat.masak, 3, 400],
  ['kaya', 'Raih total pendapatan 20.000', s => s.stat.dapat, 20000, 1500], ['desa', 'Capai 5 hati dengan semua warga', s => Object.values(s.akrab).filter(a => a.p >= 150).length, 5, 5000]
];
