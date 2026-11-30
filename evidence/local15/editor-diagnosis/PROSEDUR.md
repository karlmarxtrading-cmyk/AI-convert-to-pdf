# Mengulang diagnosis editor naskah panjang

Semua pengukuran di sini memakai teks publik yang dihasilkan oleh `scripts/generate-stress.mjs` untuk 590 bagian. Ukurannya 2.852.736 byte UTF-8 dan SHA-256-nya `eefd116818e339f7129735b07f43acb1080ea529c3726899108c7ee3db2a5cde`. Prosedur membuat profil browser baru. Jejak berisi aktivitas halaman loopback yang dibuat dari fixture tersebut. Berkas pengguna tidak diperlukan.

Jalankan pada salinan terpisah dari sumber lama dan sumber perbaikan. Pasang dependensi dari lockfile. Gunakan Chromium 156.0.8078.108, Node 24.22.3 dan Playwright 1.62.1 untuk mengulang perekaman. Tetapkan `PF_CHROME` ke executable asli dan `PF_PLAYWRIGHT` ke pemasangan Playwright. Jalur relatif pada JSON perintah dihitung dari direktori kerja shell. Jangan membangun ulang suatu salinan saat salah satu browser masih menyajikannya.

Pada satu salinan dari tiap sumber, jalankan `python3 instrument.py SALINAN` untuk menyisipkan tanda waktu batas fungsi diagnostik. Selanjutnya jalankan `node scripts/build.mjs --qa` **dari dalam salinan tersebut**. Untuk pasangan tanpa tracer, bangun QA dari salinan sumber terpisah tanpa menyisipkan tanda waktu. Nama `before` menunjuk sumber RC14. Nama `after` menunjuk perbaikan kontrol editor. Manifest pada setiap kelompok memuat fingerprint salinan yang betul-betul diukur.

Jalankan perekam secara berurutan untuk setiap pasangan. Ganti `SALINAN` dengan akar salinan yang berisi build QA. Pemanasan perangkat, penjadwalan host, instrumen dan afinitas CPU dapat memengaruhi durasi.

```sh
taskset -c 4-6 node capture.mjs '{"root":"SALINAN","out":"before","dist":"dist-qa","arms":[{"name":"fresh","trace":true},{"name":"history","history":true,"trace":true},{"name":"post-pdf","pdf":true,"trace":true}]}'
```

Ulangi untuk `after` pada sumber perbaikan. Untuk `before-plain` dan `after-plain`, gunakan sumber tanpa instrumentasi dan `"trace":false` pada ketiga kondisi. Pada kondisi tersebut, pengukuran hanya membaca penanda revisi publik dan heartbeat 16 ms. Pada kondisi `history`, editor lebih dahulu menyelesaikan revisi draf pendek. Pada `post-pdf`, studio yang sama lebih dahulu memaginasi 590 bagian menjadi tepat 1.000 halaman, memverifikasi materi, membuat PDF dari komposisi itu, lalu menutup proyek dan memulai proyek berikutnya.

Setelah keempat direktori terbentuk, jalankan `python3 summarize.py --root .`. Berkas `attribution.json` mencocokkan hash stream CDP terkompresi, identitas node DOM editor dan anaknya, timestamp fase serta kegiatan renderer pada interval heartbeat terpanjang. Hitungan invalidasi adalah jumlah peristiwa, sehingga satu node bisa tercatat beberapa kali. Durasi eksklusif membagi interval menurut slice yang sedang berjalan paling dalam dan melaporkan bagian yang tidak terekam.

Direktori `development` menyimpan percobaan awal, termasuk varian yang lebih lambat dan kontrol yang mengosongkan bidang di layar untuk mengisolasi biayanya. Perbaikan yang diperiksa tetap menampilkan seluruh sumber dan mempertahankan model, pemrosesan serta verifikasi publikasi. Pengujian formal G09, G10 dan kapasitas tambahan memiliki protokol, identitas, dan receipt tersendiri.
