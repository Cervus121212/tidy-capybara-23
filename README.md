# DompetKeluarga — Anggaran Rumah Tangga

Situs anggaran rumah tangga statis untuk make.fun bounty
**“Make the best household budget site”** (`best-household-budget-site-20261126-1457`).
Berjalan di peramban dari berkas statis, tanpa network request, di desktop maupun HP.

## Yang ada di situs

Keluarga Prasetyo (fiktif), Jakarta Selatan, **November 2026** — 7 bagian, semua lewat
tautan navigasi:

| Bagian | Isi |
|---|---|
| Ringkasan | Pemasukan Rp24.050.000, pengeluaran Rp13.600.000, sisa Rp10.450.000; donat pengeluaran per kategori; tren 6 bulan; 5 transaksi terakhir; peringatan Makan di Luar lewat anggaran |
| Pemasukan | 4 sumber (gaji Andi Rp12.500.000, gaji Sari Rp8.750.000, jualan online Rp2.350.000, bunga deposito Rp450.000) + tambah/ubah/hapus |
| Pengeluaran | Perbandingan batang per kategori + filter chip per kategori + tambah/ubah/hapus transaksi |
| Anggaran | Anggaran vs realisasi per kategori (total anggaran Rp14.550.000 vs realisasi Rp13.600.000), bilah progres, status, ubah anggaran per baris |
| Tabungan | 4 tujuan (Dana Darurat 61,7%, DP Rumah 28%, Pendidikan Anak 39%, Liburan 40%) + setor + tambah tujuan |
| Kalkulator | Aturan 50/30/20 (dibandingkan dengan angka nyata keluarga) + kalkulator dana darurat (3/6/9/12 bulan) |
| Laporan | Seluruh 42 transaksi: cari, saring jenis/kategori, urutkan, unduh CSV, atur ulang data contoh |

## Konsistensi angka

Semua angka dihitung dari satu daftar transaksi (`app/data.js`): pemasukan
Rp24.050.000 − pengeluaran Rp13.600.000 = sisa Rp10.450.000, dan setoran keempat
tujuan tabungan bulan ini (Rp3.000.000 + Rp4.000.000 + Rp2.000.000 + Rp1.450.000)
berjumlah persis Rp10.450.000. Satu-satunya kategori yang lewat anggaran adalah
Makan di Luar (realisasi Rp1.150.000 vs anggaran Rp1.000.000).

## Menjalankan

```sh
# layani app/ dari root-nya, lalu buka http://localhost:8080
node serve.ts
```

atau buka langsung `app/index.html` di peramban. Perubahan yang Anda buat
(tambah/ubah/hapus transaksi, ubah anggaran, setor tabungan) tersimpan di
`localStorage` peramban Anda sendiri; tombol “Atur ulang data contoh”
mengembalikan angka awal November 2026.

## Struktur

```
app/
  index.html   kerangka + navigasi 7 bagian
  style.css    desain orisinal (hijau tua + krem + amber)
  data.js      data keluarga + anggaran + tujuan + helper hitung
  charts.js    grafik SVG buatan sendiri (donat, batang, garis)
  views.js     satu fungsi render per bagian
  main.js      router hash + store + semua event kontrol
main.ts        menyalin app/ + screenshots/ ke /output, menulis dossier.json
screenshots/   4 render asli situs (3 desktop 1280×800, 1 HP 390×844)
```

## Screenshot

Diambil dari kode situs sendiri dengan headless Chromium (CDP):
`1-dashboard.jpg`, `2-anggaran.jpg`, `3-laporan.jpg`, `4-dashboard-phone.jpg`.
