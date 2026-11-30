# Kompatibilitas RC13

Kandidat menyimpan versi browser, putaran dan hasil setiap kasus di [laporan penuntasan](RELEASE_REPORT.md). Identitas build tersedia dalam [manifest produksi](../dist.build-manifest.json).

| Target | Skenario dan batas |
|---|---|
| Chromium 156 pada Linux | Studio produksi dan QA, Worker, empat template dalam dua bahasa, unggah, buka ulang proyek, ekspor mandiri, buka luring, paginasi, interaksi keyboard dan PDF melalui mesin cetak headless. Gerbang terpisah mengukur respons dan dokumen besar. |
| Firefox 161 pada Linux | Suite lintas browser memakai Worker dan paginasi. Tujuh fixture PDF dapat dibandingkan dengan masukan fisik, teks dan sel menggunakan penguji PDF. Lihat [hasil tiap browser](../evidence/cross-browser.json) dan [pemeriksaan PDF](../evidence/pdf-verification.json). |
| Firefox ESR 153.7 pada Linux | Dalam pemeriksaan diagnosis, angka dan tanda tertentu dapat terlihat benar tetapi menghasilkan U+FFFD saat disalin dari PDF. Peringatan sebelum cetak biasa dan buku tersedia dalam bahasa Indonesia dan Inggris. Untuk PDF yang akan dicari atau disalin, gunakan mesin yang melewati pemeriksaan teks. |
| WebKitGTK 2.54.3 | Driver serta dua jenis layar virtual dicoba. Host menolak pembuatan soket sistem jendela. Cakupan native WebKitGTK tetap terbuka. |
| Windows dan penyedia AI | G12 menguji clipboard provider yang benar-benar dipakai. G13 memerlukan dialog cetak Save/Cancel/Retry dan PDF disk. G14 memerlukan fokus, recovery dan ucapan dari pembaca layar nyata. [Pengumpulan bukti](ACCEPTANCE_PERANGKAT_HOSTING.md). |
| Cloudflare Pages | G15 memakai preview biasa melalui HTTPS. G16 memerlukan rollback aktual berizin dan bukti izin promosi terpisah. Sesudah 24 PASS, catat A07 dan jalankan A08 pada konteks `preview-rehearsal`. |

Hasil versi sebelumnya tersedia dalam [laporan RC12](RELEASE_REPORT_RC12.md). Bukti awal dan percobaan RC13 yang digantikan berada di `evidence/rc13-attempts/`.
