# E04 — bukti navigasi peramban dan kesiapan revisi

Pengujian pengembangan ini menggunakan salinan build QA milik kandidat `ec9b5bb2a41f`. Pada uji asli, 32 dari 33 skenario lulus. E04 menunggu 20 detik karena saksi memasang syarat status siap di dalam pendengar peristiwa `load`. Peramban sudah selesai memuat dokumen saat aplikasi masih memproses peristiwa itu. Pencatat peristiwa independen dalam kontrol positif merekam urutannya.

Buat salinan kandidat tersebut, termasuk dependensi terkunci dan direktori `dist-qa`, lalu terapkan `e04-ready.patch` dari akar salinan. Tempatkan `negative-controls.mjs` di samping direktori salinan bernama `candidate`. Siapkan direktori `trial` sejajar dengan `candidate`. Gunakan Node versi 24.22.3 dan tetapkan `PF_CHROME` ke executable Chromium yang telah digunakan dalam bukti kualifikasi. Jalankan dari dalam `candidate`.

```sh
npm run lint
npm run typecheck
node tests/e2e/run-e2e.mjs --only E04
node tests/e2e/run-e2e.mjs
node ../negative-controls.mjs
```

Pelari E2E menulis hasil penuh dan parsial di `evidence/`. Salin hasil parsial setelah setiap pengulangan. Kontrol terpisah menggunakan port 4610 dan konteks browser baru pada setiap kasus. Skenario E04 yang sama membaca kembali artikel yang sudah dimuat dan artikel dari unduhan HTML sesudah keputusan glif. Timings dan batas tunggu tetap sesuai skenario. Salinan build produksi dan QA tetap identik dengan kandidat asal.

Kontrol positif merekam peristiwa `load` tepercaya, revisi dan sidik jari dokumen. Keenam kontrol negatif memuat kembali dokumen dari proyek lama, memuat ulang byte yang sama sebagai objek dokumen berbeda, mengubah metadata setelah pemuatan, mengganti sumber melalui editor sampai revisi berikutnya siap, merusak karakter U+F8FF pada HTML yang ditugaskan ke frame, dan mengubah mata uang dalam byte unduhan. Pengamatan kesalahan dan mutasi setiap kasus disimpan di `trial/negative-controls.json`.
