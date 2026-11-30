# Menguji RC15

Gunakan terminal pada root paket dan runtime yang tercatat dalam .node-version. Pemeriksaan berikut berjalan lokal. Untuk tes Chromium, arahkan PF_CHROME ke executable yang tersedia. Pemeriksaan fisik memerlukan Python, PyMuPDF, lxml dan Pandoc untuk oracle sumber GFM.

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build:pages
npm run verify:static
npm run verify:http -- --local
npm run test:gate
npm run scan:secrets
npm run build:qa
npm run test:e2e
npm run test:smoke
npm run verify:release
```

Untuk menjalankan satu berkas Vitest, gunakan contoh berikut.

```bash
npx vitest run tests/unit/render/rc8-final-bytes.test.ts
```

Dari direktori induk, `python scripts/verify-archive.py` dipanggil dengan path skrip dalam ekstraksi dan path ZIP, misalnya `python paperforma/scripts/verify-archive.py PAPERFORMA_LOCAL_3.0.0-rc.15_KANDIDAT_HOLD_SOURCE_DIST_EVIDENCE.zip`. Skrip memeriksa checksum, memasang dependensi dalam folder baru, menjalankan pemeriksaan kode serta tes, lalu membangun ulang dan membandingkan semua byte dist. Opsi --offline menggunakan cache npm yang sudah terisi.

Simpan hasil ulangan pada ekstraksi terpisah agar receipt yang diserahkan tetap dapat diperiksa. Perintah lengkap yang menghasilkan setiap observasi dicatat dalam evidence/rc15/acceptance/observations/. Perbandingan PDF dan HTML memakai acuan isi dari sumber, unduhan serta PDF fisik. Pengujian performa memerlukan ZIP RC6 autentik. [Kontrak performa](PERFORMANCE_REPORT.md) · [Gerbang penerimaan](RELEASE_ACCEPTANCE.md).

## Koleksi bukti untuk putaran baru

Bangun distribusi produksi dan distribusi QA dari source yang sama sebelum mulai. Pakai salinan kerja baru yang mempertahankan lampiran harness di evidence/rc15/browser. Simpan receipt lama di luar pohon evidence/rc15/acceptance sebelum mengulang. Perintah start menolak penimpaan. Direktori evidence/rc14/ dan evidence/local14/ memuat hasil historis RC14.

```bash
npm run build:pages
npm run build:qa
node scripts/acceptance.mjs start
```

Tetapkan PF_CHROME ke executable Chromium yang akan diukur dan PF_PYTHON ke Python yang telah diprovisikan. Untuk pengukuran dasar, buat satu arsip terpisah berisi source dan dist kandidat ini dengan scripts/package-release.py. Siapkan PF_BASELINE_ZIP, PF_AUDIT_ZIP dan PF_CANDIDATE_ZIP sebagai path absolut ke arsip sumber RC14, audit independen RC14 tanggal 30 November 2026 dan kandidat RC15. Untuk buku asli, tetapkan PF_PRIVATE_SOURCE dan PF_PRIVATE_OUT di luar repository. Nomor putaran dan SHA source dapat disalin dari evidence/rc15/acceptance/start.json ke PF_RUN_ID dan PF_SOURCE_SHA.

```bash
"$PF_PYTHON" docs/verification-tools/measure-local-gates.py base --source "$PF_BASELINE_ZIP" --audit "$PF_AUDIT_ZIP" --candidate "$PF_CANDIDATE_ZIP"
"$PF_PYTHON" docs/verification-tools/run-candidate-measurements.py . --run-id "$PF_RUN_ID" --source "$PF_SOURCE_SHA" --chrome "$PF_CHROME"
"$PF_PYTHON" docs/verification-tools/measure-local-gates.py books
"$PF_PYTHON" docs/verification-tools/measure-local-gates.py controls
"$PF_PYTHON" docs/verification-tools/measure-local-gates.py capacity
"$PF_PYTHON" docs/verification-tools/measure-local-gates.py record-books
```

Gunakan --attempt dengan nama baru untuk percobaan ulang pada kolektor measure-local-gates.py. Simpan observasi pertama serta penyebab pengulangan. Jalankan empat cohort G09 sesuai protokol pada mesin tenang, sesudah seluruh kolektor lain selesai. Tambahkan bukti asli dari lingkungan yang dipersyaratkan untuk G12–G16 dan jalankan npm run verify:release agar agregator membuka kembali hasil yang terikat kandidat.

## Alur pengguna pada build produksi

Setelah build, jalankan perintah berikut dari root paket dengan Chromium melalui `PF_CHROME`, Firefox melalui `PF_FIREFOX` dan Python verifikasi melalui `PF_PYTHON`. Simpan hasil ulangan pada salinan kerja pengujian tersendiri.

```bash
node tests/offline/run.mjs
node tests/offline/large-worker.mjs
node tests/local14/storage.mjs
node tests/local14/interaction-production.mjs
node tests/local14/interaction-firefox.mjs
node tests/e2e/rc11-network-consent.mjs
```

Buka [hasil interaksi](../evidence/local15/interaction/results.json) untuk membedakan tindakan yang diterima dan dibatalkan halaman, tindakan pada editor, PDF yang diunduh, dan perilaku yang dikuasai browser. Hasil uji [pemulihan proyek](../evidence/local15/storage/results.json) dan [restart luring](../evidence/local15/offline/results.json) mencatat lingkungan masing-masing.

## Pemeriksaan paket penyerahan

Lakukan pemeriksaan pada salinan bersih. Jalankan `python3 docs/verification-tools/verify-delivery.py --help` untuk melihat parameter arsip final, lokasi log di luar proyek, dan cache npm luring. Urutan ini membangun manifest sebelum tes penerimaan yang membukanya.


## Mengulang pengujian khusus RC15

Dari root aplikasi yang telah dibangun, gunakan `docs/verification-tools/official-functional.py` untuk kelompok `gates`, `local` dan `ui`. Berikan `--source` dan `--run-id` yang cocok dengan putaran. Formulir native Windows terpisah dari tes Linux. Setiap laporan uji menjelaskan browser, build, kondisi jaringan dan cara input diberikan.

```bash
python3 tests/local15/qualify-native.py --help
node tests/offline/mixed-recovery.mjs
node tests/offline/primary-fallback.mjs
node tests/offline/primary-fallback.mjs --extended-590
```

Untuk pembanding A/B pada pemulihan cache, tentukan `PF_OFFLINE_PREVIOUS_DIST` ke folder dist dari ZIP RC14 yang sudah diverifikasi. Simpan run resmi U02 dan kapasitas pada mesin tenang. Jalankan kelompok formal dan extended sampai seluruh repetisi serta kontrol negatif selesai. Pertahankan berkas asli walaupun satu uji gagal. Empat cohort G09 kemudian memakai baseline RC6 yang autentik.

```bash
"$PF_PYTHON" docs/verification-tools/measure-local-gates.py lifecycle
"$PF_PYTHON" docs/verification-tools/measure-local-gates.py capacity
"$PF_PYTHON" docs/verification-tools/measure-local-gates.py capacity-extended
"$PF_PYTHON" docs/verification-tools/replay-capacity-pdfs.py
"$PF_PYTHON" docs/verification-tools/qualify-g09.py "$PF_RC6_DIR"
"$PF_PYTHON" docs/verification-tools/verify-capacity-and-print.py
python3 evidence/local15/recount.py capacity
npm run verify:legacy
npm run verify:release
```

Untuk hasil pengiriman, gunakan path ZIP asli dan direktori log baru di luar salinan kerja. Verifier pengiriman membuat ekstraksi sementara sendiri. Dengan cache lengkap gunakan `--offline`; bila menyimpan ZIP kualifikasi sebelum pengukuran, tambahkan `--snapshot` dan path arsip itu. Gunakan versi PyMuPDF yang dicatat pada bukti kualifikasi.

```bash
"$PF_PYTHON" docs/verification-tools/verify-delivery.py "$PF_FINAL_ZIP" "$PF_NEW_LOG_DIR" --offline
```
