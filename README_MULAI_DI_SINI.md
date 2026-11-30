# Menjalankan PaperForma Lokal RC15

**Status rilis — KANDIDAT HOLD / NO_GO.** Aplikasi dapat dijalankan secara lokal. Verifikasi Windows dan deployment Cloudflare Pages masih terbuka. [Baca hasil uji dan syarat promosi](docs/RELEASE_REPORT.md).

PaperForma mengolah Markdown, HTML dan percakapan menjadi dokumen di perangkat pengguna. Editor, font, KaTeX, Mermaid, paginasi Paged.js dan komposisi buku disertakan dalam distribusi. [Putusan dan bukti kandidat](docs/RELEASE_REPORT.md).

## Membuka studio

Ekstrak ZIP ke folder baru. Buka terminal dari folder yang memuat `package.json`. Dengan Node 24.22.3 yang sudah terpasang, satu perintah berikut menyajikan distribusi siap pakai dari perangkat sendiri, termasuk ketika perangkat sedang terputus dari internet.

```bash
node scripts/serve-dist.mjs dist 4173
```

Buka alamat HTTP localhost yang ditampilkan. Pemilik instalasi juga dapat menyajikan isi `dist/` pada satu origin HTTPS. Gunakan pengaturan header dalam `dist/_headers`. Akses dari server statis menjalankan aplikasi di browser pengguna. Hanya isi `dist/` yang merupakan web root.

## Memasang aplikasi untuk penggunaan luring

Buka bagian **Aplikasi luring** di beranda atau dialog penyimpanan. Jalankan pemasangan saat terhubung. Tunggu pemeriksaan kelengkapan aset; bila diminta, tutup tab studio lalu buka lagi pada alamat yang sama. Status **Siap luring** berarti versi aplikasi di cache sudah diperiksa. Perangkat yang baru pertama mengunjungi alamat tersebut memerlukan berkas instalasi. Cara memperbarui dan memperbaiki instalasi ada di [panduan luring](docs/local/OFFLINE.md).

## Menyimpan dokumen

Simpan perubahan sebagai proyek perangkat atau unduh **paket kerja (.pfproj)**. Cadangan ini menyertakan sumber, aset dan pengaturan. Untuk memulihkannya, gunakan **Buka berkas**. Aktifkan simpan otomatis melalui status penyimpanan jika proyek ingin dipertahankan di profil browser ini. Status simpan mengikuti hasil transaksi IndexedDB. Setelah mengimpor proyek lama yang merujuk ke gambar daring, pasangkan salinan gambar di perangkat.

Gunakan editor untuk menyeleksi, menyalin dan menyunting teks asli. Pada pratinjau baca-saja berlaku [kebijakan interaksi](docs/local/PF-INTERAKSI-1.0.md). Untuk PDF, gunakan **Terbitkan → Cetak**, tunggu pemeriksaan isi, lalu pilih tujuan PDF lokal di dialog sistem. Untuk memastikan berkas benar-benar tersimpan, buka kembali hasil di disk.

- [Lokasi mesin, data, dan aturan komersial](docs/local/PF-LOCAL-1.0.json)
- [Matriks dukungan perangkat](docs/COMPATIBILITY_RC15.md)
- [Batas produk dan pengukuran kapasitas](docs/KNOWN_LIMITS.md)
- [Gerbang penerimaan dan cara melanjutkan](docs/RELEASE_ACCEPTANCE.md)
- [Distribusi GitHub → Cloudflare Pages dan pemulihan](docs/DEPLOY_CLOUDFLARE.md)

## Membangun ulang dari sumber

Untuk mencocokkan semua berkas, jalankan `sha256sum --quiet -c SHA256SUMS` di Git Bash atau Linux. Untuk membangun ulang, gunakan Node 24.22.3 dan npm 11.6–11.x.

```bash
npm ci --include=dev
npm run build:pages
npm run verify:static
```

Instalasi dependensi pengembangan memerlukan akses registry atau cache npm lengkap. Source, tes dan bukti berada di luar direktori web publik `dist/`.


## Verifikasi dan kelanjutan pekerjaan

Buka [laporan RC15](docs/RELEASE_REPORT.md) untuk hasil kapasitas dan batas perangkat. [Matriks 49 gerbang](evidence/local15/MATRIKS_KUALIFIKASI.csv) memuat hasil per kriteria. [Register temuan](evidence/local15/REGISTER_TEMUAN_RC15.csv) memetakan 12 entri audit RC14 ke bukti RC15. [Catatan kelanjutan](evidence/local15/LANJUTKAN_DARI_SINI.txt) mencantumkan gerbang yang masih terbuka dan langkah verifikasinya.

Untuk menguji ZIP akhir, ekstrak ke folder baru dan ikuti [prosedur reproduksi](docs/TESTING.md). Jalankan kedua verifier setelah membangun `dist` dan `dist-qa`. Kode keluar 1 disertai daftar gerbang menunjukkan bahwa promosi ditahan. Periksa `docs/DEPLOY_CLOUDFLARE.md` sebelum menilai bukti preview atau rollback aktual.
