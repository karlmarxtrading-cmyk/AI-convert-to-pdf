# Pemeriksaan editor sumber pada dokumen panjang

Bukti ini berasal dari build QA pengembangan dan peramban Chromium 156 pada Linux. Identitas kedua pohon berkas dan setiap hasil pengulangan ada di `development.json`. Skor penerimaan kandidat produksi dicatat dalam matriks kapasitas tersendiri.

Pada naskah 590 bagian (2.852.736 karakter), perubahan gaya menyiapkan kolom sumber kosong dengan font, ruang bilah gulir, dan batas tata letak yang juga digunakan oleh naskah panjang. Satu-satunya berkas aplikasi yang berbeda dalam perbandingan ini adalah CSS. Inventaris luring dan service worker dibangkitkan ulang untuk masing-masing salinan.

| Urutan | Gaya kolom sumber | Jeda terbesar saat pratinjau | Jeda terbesar saat sunting ulang |
| --- | --- | ---: | ---: |
| 1 | Pembanding | 1.135 ms | 942 ms |
| 2 | Kolom kosong disiapkan | 671 ms | 824 ms |
| 3 | Kolom kosong disiapkan | 812 ms | 493 ms |
| 4 | Pembanding | 1.039 ms | 647 ms |

Semua pengulangan menghasilkan sidik jari sumber dan isi artikel yang sama. Pengujian sunting ulang pada tabel ini dilakukan sebelum paginasi agar biaya editor dapat diamati tersendiri. Pengujian kapasitas lengkap mencakup sunting ulang setelah ekspor PDF. Saat perbandingan berlangsung pada inti CPU 6–8, proses build terpisah menggunakan inti 0–2.

Di layar 390 dan 1.366 piksel, ukuran kolom, font, arah teks, dan perilaku bilah gulir untuk naskah pendek dan panjang sama dengan pembanding. Pemeriksaan asli peramban mencakup pilihan teks Ibrani, klik mouse, Ctrl+A, komposisi IME Jepang di tengah naskah, posisi kursor, serta kesesuaian teks lengkap di editor dan proyek. Hasilnya tercantum dalam `native-editing.json`.

Perubahan penghitungan biaya penyimpanan diuji secara terpisah. Ukuran tepat string JSON besar dihitung per potongan dan dipakai kembali dalam satu transaksi. Pengujian membandingkan hasil terhadap serializer bawaan untuk seluruh 65.536 unit UTF-16, pasangan dan satuan surrogate yang melintasi batas potongan, serta batas penerimaan dan penolakan proyek. Dalam urutan pembanding/baru/baru/pembanding, penanganan input memerlukan 69/34/44/67 ms. Jeda pratinjau pengulangan tersebut tetap bervariasi.

## Mengulang pemeriksaan

Jalankan dari akar proyek dengan dependensi terkunci dan Chromium asli terpasang. `replay.mjs` menyalin distribusi QA ke dua direktori hasil baru, menyiapkan kedua varian CSS, membuat ulang inventaris yang cocok, lalu menjalankan urutan empat pengulangan dan pemeriksaan dua ukuran layar. Jika perlu, tetapkan `PF_CHROME` ke executable Chromium. Folder hasil yang dipilih harus berada di luar direktori distribusi masukan.

```sh
npm ci
npm run build:qa
node evidence/rc14/performance/diagnostics/capacity-development/editor/replay.mjs dist-qa /tmp/paperforma-editor-results
```

`timing.json` menyimpan sampel heap, waktu native focus/getter/setter/input, durasi kerja panjang, dan jeda timer setiap 16 ms. `fidelity.json` menyimpan ukuran dan penampilan kolom serta hasil penyuntingan. Waktu baru bergantung pada perangkat dan beban kerja peramban. Gunakan distribusi dan persetujuan penerimaan resmi untuk menilai ambang kontrak produksi.


## Pemeriksaan selector akhir dan PDF fisik

Pemeriksaan performa empat pengulangan memakai selector relasional tanpa pembungkus. Versi akhir membungkus lengan selector baru dalam `:is(...)`. Pengukuran asli peramban menghasilkan ukuran, font, dan perilaku penyuntingan yang sama pada keadaan kosong, pendek, dan panjang di kedua ukuran layar. Pada kontrol parser, lengan untuk naskah panjang tetap cocok saat pseudo dalam lengan lain tidak tersedia. Lihat `final-selector-equivalence.json` dan sidik jari dalam `development.json`.

Pemeriksaan tambahan membentuk PDF, menyunting ulang, membatalkan publikasi dan membuat proyek baru pada tab yang sama. Kedua putaran 501 halaman memenuhi semua ambang pengembangan. Pada tiga putaran 1.000 halaman, kesiapan cetak tercapai dalam 36,429 / 81,089 / 78,742 detik, sedangkan sunting ulang memerlukan 10,719 / 14,196 / 12,402 detik. Ketiganya masih melewati sebagian ambang. Pembaca PyMuPDF independen memverifikasi kelima PDF, termasuk isi paragraf, tabel, penanda, halaman dan font. Keempat kontrol negatif terdeteksi. Uji ini mendahului perbaikan terpisah untuk pekerjaan aktif saat dialog publikasi terbuka. Lihat `physical-development.json` untuk setiap hasil dan identitas artefak.
