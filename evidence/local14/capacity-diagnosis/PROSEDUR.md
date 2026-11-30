# Mengulang diagnosis pratinjau dokumen 1.000 halaman

Gunakan salinan kerja terpisah untuk menjaga bukti kualifikasi awal. Ekstrak ZIP ke direktori bernama `candidate`. Sediakan Node dan dependensi dari lockfile, bangun profil QA dengan `npm run build:qa` dan arahkan variabel `PF_CHROME` ke executable Chromium lokal. Hasil pengukuran merujuk ke versi Chromium yang tercatat dalam `summary.json`.

Buat direktori `preview-traces` sejajar dengan `candidate`. Salin dua berkas prosedur `capture.mjs` dan `summarize.py` ke dalamnya. Dari direktori `candidate`, jalankan perintah berikut pada Linux yang memiliki CPU logis 4 dan 5.

```sh
taskset -c 4-5 node ../preview-traces/capture.mjs
taskset -c 4-5 python3 ../preview-traces/summarize.py
```

Skrip membangkitkan fixture publik 590 bagian di perangkat dan memeriksa hash terhadap pengukuran resmi. Dua sesi awal menangkap interval timer, kegiatan thread utama, waktu penetapan srcdoc dan pemuatan iframe. Berkas jejak berukuran besar ditulis ke direktori saudara. Ringkasan diagnosis ditulis ke salinan kerja. Bandingkan SHA-256 fixture dan distribusi. Hash jejak serta durasi dapat berbeda pada pengulangan.

Keputusan LOC-07 berasal dari pengujian kapasitas resmi. Kegiatan `Layout` yang dicatat di sini belum menunjuk elemen DOM tertentu.
