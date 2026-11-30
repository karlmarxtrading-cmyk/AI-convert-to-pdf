# Batas yang perlu diketahui pengguna RC15

- Nama penyedia AI belum cukup untuk menentukan kompatibilitas. Hasil paste bergantung pada kedua MIME di clipboard, struktur wrapper, browser dan OS. Periksa rumus ambigu pada pratinjau.
- PDF menggunakan mesin cetak browser dan font lokal/tersemat yang disediakan aplikasi. Pilihan ukuran halaman, margin, header dan skala di dialog dapat mengubah paginasi. File PDF hasil otomasi, PDF dari dialog sistem dan bukti pada Windows dicatat terpisah.
- Teks, jumlah blok dan akhir naskah dapat diperiksa secara menyeluruh. Penilaian visual glif dan tata letak berlaku pada halaman yang diperiksa. Karakter privat tanpa pemetaan memerlukan keputusan pengguna.
- Bentuk satu paragraf, tabel panjang, banyak heading dan paragraf terpisah diuji masing-masing. Kapasitas perangkat serta beban browser tetap berpengaruh. Simpan cadangan proyek asli bila proses cetak berakhir dengan diagnosis.
- Untuk aset SVG, referensi raster yang diterima diperiksa sebelum decode. Batas gambar 40 MP dan 16.384 piksel per sisi. Seluruh proyek berbagi anggaran 200 MP. Setiap raster berbeda dihitung sekali dalam satu aset SVG. Setiap entri aset proyek menyumbang biayanya sendiri.
- Pada Firefox ESR 153.7 di Linux, sebagian teks PDF yang tampak benar dapat berubah ketika disalin atau dicari. Untuk pekerjaan yang memerlukan penyalinan teks persis, pilih kombinasi browser dan versi yang memiliki hasil PDF terverifikasi pada laporan kandidat.
- Penyimpanan editor terkait dengan origin browser. Sebelum pindah origin, menghapus data atau melakukan rollback, unduh cadangan .pfproj dan uji pemulihannya.

[Matriks dukungan](COMPATIBILITY_RC15.md) · [Hasil terukur](RELEASE_REPORT.md).

## Hasil kandidat yang dibundel

Status G09, G10 dan U02 beserta batas pengujian tersedia dalam [laporan kandidat](RELEASE_REPORT.md).


## Gambar SVG dengan raster tertanam

PaperForma mendukung PNG, JPEG, GIF, dan WebP base64 pada atribut `href` dan `xlink:href` elemen `image`. Pengunggahan dan impor proyek memeriksa tipe, header, dimensi dan ukuran sebelum gambar digunakan. Batas berkas aset adalah 10 MiB. Batas tiap sisi raster adalah 16.384 piksel. Jumlah piksel raster unik di dalam satu SVG dibatasi 40 juta. Ukuran kanvas SVG yang kecil tidak mengurangi biaya raster tersebut.

Sebelum membuat DOM, pembaca membatasi markup SVG sampai 400.000 tanda pembuka tag. SVG dapat memuat sampai 256 referensi raster. Pengulangan isi raster yang identik di dalam satu SVG dihitung sekali. Proyek menagih setiap jalur aset, termasuk dua nama berkas untuk SVG yang sama. Penempatan berulang dari jalur yang sama di naskah menggunakan biaya aset tersebut sekali. Total anggaran proyek adalah 200 juta piksel. Sumber inline dan diagram berbagi sisa anggaran dengan aset.

Impor SVG memerlukan DOM browser untuk sanitasi. Raster pada CSS, elemen lain, atau format tertanam yang tidak dapat diperiksa menghasilkan penolakan yang menjelaskan alasan. Kuota menggunakan dimensi header gambar. Pemeriksaan ini tidak menilai setiap frame animasi atau menjamin kapasitas memori perangkat.

## Dokumen besar

Lihat [hasil terukur](RELEASE_REPORT.md) untuk setiap ukuran, angka waktu, jumlah PDF terverifikasi dan batas perangkat.


Pada RC15 dengan Chromium 156 di Linux, uji khusus yang sengaja membuat **Worker utama** gagal menemukan perbedaan antara hasil cetak dan kecepatan edit. Pada 28 bagian (48 halaman), jeda preview maksimum mencapai 815 ms. Pada fixture 590 bagian, fallback main thread menghasilkan HTML dan PDF 1.000 halaman dengan seluruh isi terverifikasi; jeda antarmuka mencapai **5.595 ms**. Pengguna akan melihat peringatan ketika aplikasi beralih ke main thread. Untuk dokumen besar yang membutuhkan batas jeda 1.000 ms, gunakan mode Worker utama pada perangkat yang telah dikualifikasi. [Bukti pembacaan ulang PDF dari fallback](../evidence/local15/primary-fallback-590-native-edit/physical-replay.json).
