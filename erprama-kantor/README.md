# Erprama Dokumen

Aplikasi laptop untuk dokumen (**Naskah**) dan spreadsheet (**Lembar**). Bekerja tanpa internet.
Aplikasi mandiri, tidak berafiliasi dengan Microsoft.

| | Buka dan simpan | Ekspor |
|---|---|---|
| Naskah | `.docx` `.naskah` `.txt` | PDF, cetak |
| Lembar | `.xlsx` `.lembar` `.csv` | PDF, cetak |

`.naskah` dan `.lembar` adalah format asli yang menyimpan semuanya secara utuh.

## Installer lewat GitHub Actions

Setiap push ke `main` yang mengubah `erprama-kantor/` atau file workflow-nya, GitHub membuat installer di Windows, lalu mengujinya (pasang, buka, copot).
Untuk menjalankannya manual: tab **Actions** → **Build installer Windows** → **Run workflow**.
Hasilnya ada di bagian **Artifacts** pada halaman run, disimpan 30 hari. Perlu login GitHub untuk mengunduh.

## Membuat installer sendiri

Perlu Node.js 22 atau lebih baru.

```bash
npm install
npm start            # mencoba tanpa memasang
npm run installer    # hasil: release/Erprama-Dokumen-Setup-1.0.0.exe
```

Di Linux pakai `npm run installer:linux` (tidak perlu wine). `npm run uji` memerlukan Playwright;
`test/asing.mjs` juga memerlukan `asing.docx` dan `asing.xlsx` di folder `EK_OUT`.

## Belum didukung

`.doc`/`.xls` lama, makro, tabel pivot, komentar, lacak perubahan, catatan kaki, daftar isi otomatis,
periksa ejaan, dan kolaborasi daring. Grafik di Lembar berupa gambar, jadi tidak ikut berubah bersama datanya.
