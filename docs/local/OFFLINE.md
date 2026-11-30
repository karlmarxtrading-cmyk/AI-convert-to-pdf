# Instalasi, pembaruan dan pemulihan

1. Buka editor dari HTTPS atau localhost pada profil browser yang akan dipakai. Di Beranda → Privasi atau Studio → Status simpan → **Aplikasi luring**, pilih **Pasang / perbaiki**. Browser mengunduh inventaris versi tersebut, termasuk chunk yang baru diperlukan saat mencetak, membuat diagram atau mengganti font.
2. Tunggu pemeriksaan hash dan kelengkapan instalasi. Jika ada petunjuk membuka kembali aplikasi, simpan pekerjaan lalu tutup tab studio dan buka lagi pada alamat yang sama. Periksa status **Siap luring** sebelum memutus jaringan.
3. Ketika perangkat kembali terhubung, gunakan kontrol pembaruan pada panel. Selesaikan pekerjaan cetak dan simpan sumber. Jika ada versi menunggu, tutup semua tab PaperForma agar browser dapat beralih versi. Satu sesi memakai satu versi aset.
4. Jika cache hilang, rusak atau pemasangan terputus, sambungkan jaringan dan gunakan pemasangan/perbaikan pada panel. Jika kuota penyimpanan penuh, salin cadangan proyek ke berkas lokal sebelum memberi browser ruang tambahan. Pemasangan tidak memerlukan penghapusan database proyek. Menghapus seluruh data situs melalui pengaturan browser dapat menghilangkan proyek.
5. Jika versi baru bermasalah, pemilik hosting dapat menyajikan kembali satu distribusi utuh yang telah diverifikasi. Pada perangkat, ulangi pemeriksaan pembaruan dan tutup semua tab sesudah pekerjaan tersimpan. Bukti pengujian mekanisme cache tersedia dalam [hasil instalasi](../../evidence/local14/offline/results.json).

Pada profil baru, kunjungan pertama saat server tidak dapat dijangkau memang gagal. Pemeriksaan `firstVisitOffline` lulus jika browser tidak dapat memuat studio sebelum pemasangan lengkap. Instalasi awal tetap memerlukan distribusi dari server statis HTTPS atau localhost.

Jika berkas pembuka atau modul utama versi lama hilang, panel perbaikan mungkin tidak tampil. Sambungkan kembali ke origin yang sama dan muat ulang alamat aplikasi agar browser memeriksa versi yang sekarang disajikan. Beri waktu untuk mengunduh aset. Simpan pekerjaan di tab lain, selesaikan pencetakan, lalu tutup seluruh tab PaperForma. Buka kembali alamat yang sama pada profil browser yang sama. Setelah status **Siap luring** muncul, buka **Status simpan** dan pilih proyek tersimpan yang sesuai.

Jika modul Worker analisis utama gagal dimuat, studio menampilkan pemberitahuan dan memproses naskah pada thread utama perangkat. Parser sinkron dapat menunda input selama satu fase. Bukti kasus ini mencakup sumber, progres, respons editor, pembatalan publikasi, pemulihan dan keluaran HTML/PDF pada ukuran yang tercantum di receipt. Kegagalan child Worker saat Worker utama masih berjalan mempunyai hasil pengujian tersendiri. Kapasitas 1.000 halaman pada fallback thread utama belum dibuktikan. [Bukti fallback utama](../../evidence/local15/primary-fallback/results.json) · [Bukti peralihan versi](../../evidence/local15/mixed-recovery/results.json).

Proyek tersimpan per origin dan profil browser. Untuk berpindah domain atau perangkat, unduh `.pfproj` dan buka di tujuan. HTML dan PDF adalah keluaran pembaca. Pengguna perangkat bersama sebaiknya memakai profil OS/browser terpisah untuk dokumen pribadi.

Browser dapat memeriksa pembaruan skrip statis ketika jaringan tersedia. Uji produk memantau permintaan aset aplikasi dan data dokumen dari tab, iframe dan Worker. Aktivitas sistem operasi dan layanan perangkat berada di luar pengamatan tersebut. Alur distribusi menggunakan HTTPS/localhost. Dukungan klik ganda melalui `file://` tidak ditawarkan.

## Mengulang pemeriksaan

Jalankan dari root kandidat sesudah build produksi dan awal penerimaan. `PF_CHROME` dapat menunjuk biner Chromium; `PF_PYTHON` menunjuk Python dengan PyMuPDF sesuai toolchain. Pembacaan isi PDF juga menggunakan `pdftotext`.

```sh
node tests/offline/run.mjs
node tests/offline/large-worker.mjs
node tests/offline/mixed-recovery.mjs
node tests/offline/primary-fallback.mjs
node tests/offline/primary-fallback.mjs --extended-590
```

Untuk menguji pembaruan dua rilis yang diterbitkan, tetapkan `PF_OFFLINE_PREVIOUS_DIST` ke direktori `dist` versi sebelumnya yang lengkap. Tanpa nilai ini, penguji membuat rilis A sintetis dengan URL modul utama dan inventaris yang berbeda. Rilis B diambil dari build produksi yang sedang diuji. Kedua kasus kerusakan menggunakan profil Chromium terpisah.

Opsi `--extended-590` mengukur dokumen sintetis 590 bagian ketika modul utama Worker gagal dimuat. Hasil terpisah memuat jeda event loop, progres yang tampak, waktu pembatalan, dan pemeriksaan fisik PDF bila keluaran berhasil. Jumlah halaman ditentukan dari PDF yang dihasilkan. [Diagnosis ukuran besar](../../evidence/local15/primary-fallback-590/results.json).

[Service Worker dan siklus pembaruan · MDN](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers).
