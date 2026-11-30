# Riwayat keputusan peninjauan

Sumber catatan ialah `evidence/local14/catatan-peninjauan.json` dalam ZIP RC14 yang diverifikasi. Kedua penolakan tercatat pada percobaan historis. Waktu dinding tiap perintah dan teks notifikasi lengkap tidak tersedia dalam catatan itu.

| Tindakan yang tercatat | Alat dan sasaran | Alasan yang tersimpan |
| --- | --- | --- |
| `npm audit --omit=dev --json` dan rencana audit semua dependensi | Terminal shell, pemantauan melalui `write_stdin`, target `registry.npmjs.org` | Peninjauan menilai permintaan registry sebagai koneksi eksternal yang bertentangan dengan persyaratan luring. |
| `npm run test:browsers` dan `npm run test:pdf` pada peluncuran semula | Terminal shell, pemantauan melalui `write_stdin`, layanan pengaturan latar Firefox. Domain spesifik tidak tercatat. | Peninjauan menolak kontak dengan layanan pengaturan eksternal Firefox. Mode luring npm saja masih memungkinkan lalu lintas browser. |

Putaran RC15 menggunakan audit advisori 30 November yang sudah tersimpan dalam ZIP audit masukan. Inventaris dan metadata seluruh 439 lokasi dependensi cocok dengan lockfile. Berkas pendukung ada di `dependency-review/`. Pengujian browser memakai proses yang dikonfigurasi untuk aset lokal dan loopback. Bukti setiap sesi browser menyebutkan kontrol jaringan serta hasil pengamatan yang benar-benar tersedia.

Simpan pesan peninjauan apa adanya jika muncul penolakan baru. Catat operasi, sasaran, alasan yang ditampilkan dan langkah yang masih dapat dijalankan secara lokal. ID akun, URL bertanda tangan, kredensial dan isi dokumen privat berada di luar catatan publik.
