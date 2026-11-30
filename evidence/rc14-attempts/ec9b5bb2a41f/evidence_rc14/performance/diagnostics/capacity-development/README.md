# Diagnosis kapasitas pada build pengembangan

Setiap sampel pengembangan diambil satu kali. Waktu, status, hitungan halaman dan hasil pemeriksaan tercatat di JSON masing-masing. Gate rilis memakai seluruh repetisi serta identitas build resmi.

| Tahap pengembangan | Bagian sumber | Halaman aktual | Pratinjau (ms) | Tata letak (ms) | Total siap periksa (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Paginasi bertahap, tahap awal | 295 | 501 | 5742 | 26856 | 32598 |
| Paginasi bertahap, tahap awal | 590 | 1000 | 8401 | 64906 | 73307 |
| Jeda per halaman dan progres terukur | 590 | 1000 | 9169 | 58973 | 68142 |
| Penomoran sebelum memasang DOM fisik, pemasangan bertahap | 590 | 1000 | 9682 | 49293 | 58975 |
| Versi pengembangan akhir dengan progres payload dan jeda pratinjau | 590 | 1000 | 10849 | 49910 | 60759 |

Batas lama pemrosesan bertahap membutuhkan 6000 anak elemen. Fixture 590 bagian mempunyai 5902 blok terverifikasi. Paged.js harus mengolah keseluruhan tubuh berulang kali sewaktu memantapkan nomor daftar isi. Build ini membagi dokumen bisnis panjang pada batas blok, mendahulukan judul, lalu menghitung kembali peta tujuan atas halaman yang benar-benar dihasilkan. Pemeriksaan sesudah HTML dibuka kembali mempertahankan pemeriksaan seluruh halaman, isi, tautan dan geometri. Pemisahan dapat mengubah nomor halaman. PDF awal 501 dan 1000 halaman juga diuji secara terpisah terhadap paragraf dan sel sumber.

Sampel `stream-590.json` menemukan jeda antarpembaruan sebesar 5018 ms selama pembuatan payload. Versi berikutnya memberi status setelah sumber diperiksa, artikel selesai, fon dimuat dan dokumen disusun. Jeda peristiwa pratinjau mencapai 1192 ms. Pengukuran tambahan `preview-profile.json` merekam waktu tugas utama, DOM iframe dan peristiwa editor. Satu percobaan tipografi editor untuk dokumen panjang menurunkan jeda awal dari 1656 menjadi 778 ms. Pengujian sebelumnya juga menemukan dua tahap pemeriksaan DOM berturut-turut, sehingga aplikasi kini memberi kesempatan selama satu interval layar di antara tahap-tahap tersebut.

Dalam sampel pengembangan akhir, angka pertama muncul setelah 489 ms, jarak terpanjang antarpesan 2846 ms dan verifikasi fisik internal lulus pada 1000 halaman. Waktu total 60.759 ms serta beberapa jeda antarmuka (1421 ms di pratinjau, 1135 ms saat pemuatan awal halaman) melewati batas formal. Data ini memerlukan evaluasi semua repetisi dari build yang dibekukan.

Pengumpul mandiri memakai Chromium Linux dan fixture publik dari `scripts/generate-stress.mjs`. Untuk mengulang pengukuran pada salinan build sendiri, letakkan salinan `collect-layout.mjs` di `tests/e2e/pilot-layout.mjs`, tetapkan PF_CHROME, lalu jalankan `node tests/e2e/pilot-layout.mjs 590 hasil dist-qa` dari akar proyek. Perintah menulis JSON, HTML dan PDF ke direktori induk. Argumen opsional `layout` di akhir hanya mengukur tata letak. Pengumpul `collect-preview.mjs` dijalankan dari lokasi tes yang sama dan mengacu ke snapshot diagnostik dist-stream. Nilai pengukuran mencakup perubahan beban host.
