# G09 – penelusuran p95 pratinjau trigonometri

Kandidat `60c73f8b68110e4270009fb5007caa4afa7c22abff34c32c8862f79b642fe8b2`. Hasil resmi **FAIL**. Penghitungan di bawah menggunakan semua pasangan terukur pada kedua kohor Chromium. Sampel pemanasan tetap ada di bukti mentah dan dikecualikan dari statistik sesuai protokol. Pengukuran diagnostik di bagian akhir terpisah dari pengukuran resmi.

| Waktu pratinjau, ms | RC6 median | RC13 median | RC6 p95 | RC13 p95 | Rasio p95 | RC13 lebih lambat dalam pasangan |
|---|---:|---:|---:|---:|---:|---:|
| Kohor 1 | 1.634,20 | 1.546,85 | 3.127,80 | 2.392,50 | 0,765 | 17/40 |
| Kohor 2 | 1.460,50 | 1.472,55 | 1.797,20 | 2.184,30 | 1,215 | 22/40 |

Pada kohor 2 ambang p95 RC13 sebesar 1.976,92 ms. Hasil aktual melampauinya 207,38 ms. Dengan 40 sampel, p95 adalah sampel ketiga terlambat. Pada RC13 ketiga sampel terbesar terjadi pada ronde 14, 19, dan 35 (3.265,3, 2.894,8, dan 2.184,3 ms). RC6 pada tiga pasangan itu masing-masing 1.387,1, 1.458,9, dan 1.457,8 ms. Ketiganya tersebar di tiga blok browser dan kedua urutan eksekusi. Koleksi sah, pemeriksaan pasangan memberi keluaran ekuivalen. Selisih median **dalam pasangan** berubah dari −75,2 menjadi +45,45 ms. Dari kohor 1 ke 2, p95 absolut RC13 turun 8,7%, sedangkan p95 RC6 turun 42,5%. Variasi acuan ikut menentukan besar rasio. Catatan load rata-rata satu menit pada awal tiap arm tidak memberikan atribusi sebab pada thread atau proses tertentu.

## Cakupan pengukuran dan penelusuran

Driver resmi memuat iframe BUS-01 kosong, menunggu dokumen pratinjau serta font awal siap, mengisi editor dengan fixture 15.223 unit UTF-16, dan mengirim peristiwa DOM `input`. Jam pratinjau menyertakan commit, debounce, pembuatan snapshot, worker, integritas, komposisi DOM, tampilan iframe, pemeriksaan 231 rumus, dan `fonts.ready`. Ekspor HTML dan paginasi dicatat oleh metrik lain. Catatan resmi Chromium tidak merinci durasi tiap tahap. Ketiga sampel puncak di atas tidak memiliki rekaman profiler.

Pengukuran tambahan menjalankan enam pemasukan baru pada UI produksi asli, tiga per versi, di Chromium pada CPU 7–8 dengan iframe dan pengaturan viewport yang sama. Skrip mengamati pesan worker, pengisian `srcdoc`, serta kesiapan DOM dan font. Urutan RC6, RC13, RC13, RC6, RC13, RC6. Setiap browser context dimulai sekali per versi dan dipakai kembali untuk iframe baru. Tidak ada putaran ekspor/cetak di antara sampel ini. Perbedaan pemanasan cache, CPU, dan aktivitas observasi membatasi perbandingan waktu langsung dengan kohor resmi. Titik penerimaan pesan worker merupakan waktu callback pengamat, bukan pengukuran CPU; `workerTotal` dan `workerPhases` berasal dari worker.

| Versi | Waktu kirim ke worker dari awal input | Total pratinjau berturut-turut |
|---|---|---|
| RC6 | 266,5 / 265,6 / 258,8 ms | 5.084,7 / 1.587,9 / 1.411,8 ms |
| RC13 | 268,1 / 259,6 / 261,8 ms | 4.825,8 / 2.615,2 / 1.403,4 ms |

Waktu fisik bervariasi pada kompilasi rumus/worker dan setelah pengisian iframe pada kedua versi. Rasio kecepatan tidak tetap antar pasangan diagnostik. Kedua versi menggunakan penjadwalan 250 ms pada ukuran fixture ini. Penundaan tersebut terukur pada semua enam kasus, tetapi tidak menjelaskan perubahan antarkohor. Penempelan melalui clipboard nyata menggunakan handler khusus; driver kinerja mengirim peristiwa `input` umum.

Tahap Node dari 40 pengukuran per versi/kohor juga tersedia. Median parse+render RC13 bertambah 7,5 ms dan 11,8 ms, dan median model integritas bertambah 7,9 ms dan 8,3 ms. Median refresh penuh RC13 membaik 275,1 ms dan 362,5 ms. Pengukuran Node tidak mencakup rasterisasi atau scheduling Chromium. Perubahan kecil ini, besarnya variasi, dan enam profil tambahan belum mengidentifikasi fase produksi tertentu sebagai penyebab kegagalan p95.

## Tindak lanjut

Pertahankan catatan resmi dan status FAIL untuk identitas ini. Tidak ada perbaikan source yang lolos validasi sebagai obat untuk penyebab spesifik sampel p95. Untuk diagnosis lanjutan, tentukan terlebih dahulu rencana observasi terpisah yang menangkap tahap aplikasi, main/worker trace, antrean tugas, layout/font/paint dan kompetisi CPU per arm pada host terkontrol. Kualifikasi kandidat baru dijalankan setelah perubahan produk yang dapat dibuktikan lewat uji independen. Penjadwalan segera khusus untuk operasi paste atau impor yang telah selesai dapat diuji sebagai perbaikan UX terpisah. Dampak pada pembatalan/stale, rangkaian ketikan dan IME, biaya pembaruan yang berulang, serta keutuhan ekspor harus diuji pada interaksi pengguna. Mengubah handler paste fisik saja tidak mengubah peristiwa yang diukur driver G09.

Data rinci tersedia dalam `paired-analysis.json` (ronde, urutan, blok, median/MAD/ekor), `node-stage-distributions.json` (median dan p95 per tahap Node), dan `stage-samples.json` (enam pengamatan native tambahan). Sumber angka resmi berada di `evidence/rc13/performance/`.
