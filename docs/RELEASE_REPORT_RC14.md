# PaperForma Lokal 3.0.0-rc.14 · Laporan kualifikasi

**Keputusan rilis NO_GO.** Kualifikasi kandidat menurut pemeriksa PF-LOCAL-1.0 berstatus **NO_GO**. Pada 24 gerbang G/U, hasilnya 5 BLOCKED, 19 PASS. Pada 12 gerbang lokal, hasilnya 2 BLOCKED, 1 FAIL, 2 NOT_APPLICABLE, 7 PASS. Pada 11 gerbang interaksi, hasilnya 11 PASS.

Verifier menandai FAIL untuk LOC-07. Bukti target masih dibutuhkan untuk G12, G13, G14, G15, G16.

Prasyarat A07 berstatus **BLOCKED**. Latihan deployment dan rollback A08 berstatus **NOT_RUN**. Belum ada persetujuan rilis produksi dalam keputusan ini.

| Identitas | Nilai |
| --- | --- |
| Profil dan runtime | PF-LOCAL-1.0 · PF-INTERAKSI-1.0 · Node v24.22.3 |
| SHA-256 source | `7d6a041fb3e7260e7bbee39d3b2c7c3f2194ec99441f9fc8031cb90b484445c5` |
| SHA-256 dist produksi | `f0683c92e666559fb94f26b431b5e182b2ddc56075af956eefff5f300099b1da` |
| SHA-256 dist QA | `17845af1a7a900f97150a63a068db9526347be64fc6a935227bc4bcbc939cae7` |
| Run dan awal UTC | `b3a13466-2653-418e-b241-c6327784616d` · 2026-11-29T21:18:02.883Z |

[Manifest produksi](../dist.build-manifest.json) · [Awal pengukuran](../evidence/rc14/acceptance/start.json) · [Keputusan lengkap](../evidence/local14/release.json)

## Perubahan yang diuji

- Gambar Markdown dan raster Mermaid memakai berkas yang dipilih pengguna atau data raster tervalidasi. URL asli tetap tersedia saat salinan belum ada. API ekspor menolak publikasi daring dan menyediakan standalone, ZIP serta publikasi luring.
- Browser memasang inventaris rilis yang mencakup editor, font, Worker, halaman cetak, frame Mermaid dan modul dinamis. Status instalasi, pergantian versi dan perbaikan cache tersedia di studio.
- Pembacaan proyek lama memeriksa token simpan sebelum memigrasikan izin jaringan. Alur simpan menangani konflik antartab serta menyediakan salinan pemulihan.
- Studio menangani pintasan pada elemen yang dapat menerima event, dengan pengecualian untuk penyuntingan, salin yang disengaja, unduhan resmi dan pencetakan.
- Pada buku besar, mesin memberi browser giliran setelah paling banyak empat halaman atau 32 milidetik kerja terukur. Setiap halaman tetap melalui paginasi dan pemeriksaan isi. Jeda aktual serta waktu siap cetak dicatat per ukuran di bagian kapasitas.
- Saat dialog publikasi menutupi studio, pemeriksaan halaman otomatis dapat berhenti untuk memberi ruang bagi proses cetak. Setelah dialog ditutup, studio melanjutkan pemeriksaan revisi aktif. Membuka panel Pemeriksaan menampilkan tahap aktual dan jumlah blok naskah.
- Studio menampilkan hash revisi dan status siap setelah iframe selesai memuat isi revisi aktif. Perpindahan proyek dan penyuntingan saat pemuatan membatalkan hasil lama. Jalur ini juga dipakai saat menampilkan ulang dokumen dari cache.

[Daftar perubahan dan hash](../evidence/local14/changes.json) · [Kontrak lokal](local/PF-LOCAL-1.0.json) · [Kontrak interaksi](local/PF-INTERAKSI-1.0.md)

## Build, distribusi dan suite

| Pemeriksaan | Status | Cakupan hasil | Bukti |
| --- | --- | --- | --- |
| Build produksi | PASS | — | [log](../evidence/local14/commands/build-prod.log) |
| TypeScript | PASS | — | [log](../evidence/local14/commands/typecheck.log) |
| Lint | PASS | — | [log](../evidence/local14/commands/lint.log) |
| Analisis dist statis | PASS | — | [log](../evidence/local14/commands/static.log) |
| HTTP statis lokal | PASS | 185/185 berkas dibandingkan | [log](../evidence/local14/commands/http.log) |
| Pemindaian rahasia | PASS | — | [log](../evidence/local14/commands/secret-scan.log) |
| Kontrol gerbang | PASS | tests 30, pass 30, fail 0, skipped 0 | [log](../evidence/local14/commands/acceptance-tests.log) |
| Uji lintas browser | FAIL | Lihat hasil per mesin pada bagian perangkat. | [log](../evidence/local14/commands/browsers.log) |

**Daftar kerentanan npm.** Pada percobaan sebelumnya, peninjauan otomatis menghentikan perintah terminal `npm audit --omit=dev --json` yang hendak menghubungi `registry.npmjs.org`. Alasannya adalah pembatasan koneksi eksternal selama pengujian luring. Pada kandidat akhir, pencocokan luring atas 439 entri dependensi dan hash lockfile berstatus PASS. Pada 30 November 2026 pukul 01.17 WIB, audit terdahulu atas lockfile yang sama melaporkan 0 kerentanan untuk paket produksi dan 0 untuk seluruh dependensi. Pembaruan daftar pada kandidat akhir berstatus **BLOCKED**.

Pada percobaan yang sama, peninjauan terminal menghentikan rangkaian `npm run test:browsers` dan `npm run test:pdf` karena Firefox mencoba menghubungi layanan pengaturan eksternal. Pesan peninjauan tidak merinci nama domain. Hasil tersebut tercatat saat memantau proses melalui `write_stdin`. Pada kualifikasi akhir, Firefox dijalankan dengan pengaturan jarak jauh dan telemetri dimatikan serta koneksi dibatasi ke loopback.

[Inventaris kandidat, waktu pemeriksaan dan log npm](../evidence/local14/dependency-review.json) · [Tindakan yang dihentikan peninjauan](../evidence/local14/catatan-peninjauan.json)

Build bersih dari ZIP kualifikasi menghasilkan 186 berkas dist identik. Pemeriksaan arsip mencakup 7.784 checksum. Status build bersih **PASS**.

Eksekusi suite utama pada ekstraksi bersih mencatat berkas Vitest 94 passed (94), kasus Vitest 711 passed (711), tests 14, pass 14, fail 0, skipped 0. Hitungan suite utama dan tes fokus di bawah dapat mencakup kasus yang sama.

[Receipt build bersih](../evidence/rc14/build-tests/clean-receipt.json) · [Log suite utama](../evidence/rc14/build-tests/clean-build.log)

Pengujian menyeluruh studio mencatat total 33, pass 33, fail 0.

[Catatan suite](../evidence/rc14/user-suite/ui-e2e.json)

Smoke lokal mencatat PASS 12.

[Catatan suite](../evidence/rc14/user-suite/smoke.json)

## Offline, penyimpanan, integritas dan berkas unduhan

**Offline PASS** pada HeadlessChrome/156.0.8078.108. Inventaris memasang 183 berkas (10.268.705 byte). 27/27 pemeriksaan berhasil. Reload luring PASS, restart dingin PASS, kunjungan awal tanpa pemasangan PASS, pembaruan menunggu PASS, rollback cache PASS dan perbaikan cache PASS.

Observasi target browser mencatat 1.253 permintaan dan pencatat HTTP lokal menerima 703. Permintaan di luar aturan 0, transport di luar aturan 0. Pemeriksaan kebocoran penanda dokumen berstatus PASS.

Pada jalur resource dokumen, 10/10 skenario berhasil. Dengan berkas proyek lama, diagram, ekspor dan cetak, browser mengamati 37 permintaan ke 31 path rilis. Referensi luar origin yang diminta sebanyak 0.

**Penyimpanan PASS**. 9/9 pemeriksaan berhasil. Proyek RC13 revisi 2 dimigrasikan menjadi revisi 3. Konflik dua tab PASS, cadangan PASS, pemulihan PASS dan kegagalan kuota PASS.

**Integritas dokumen dan aset**. 8/8 pemeriksaan lulus. Suite fokus menjalankan 66 tes. Matriks spasi mencakup 60 blok. Oracle independen memeriksa 81 kasus render serta 10 kasus clipboard. 4 perubahan isi disengaja diuji. DOC-01 PASS, DOC-02 PASS, SEC-01 PASS, sanitizer PASS, impor ZIP PASS dan anggaran resource PASS.

Produksi menjalankan 8 kombinasi templat dan bahasa. Pembuktian meliputi unduhan asli, pembukaan kembali proyek dan HTML luring. Perbandingan dokumen campuran mencakup 6 halaman PDF, dengan 6 raster halaman identik terhadap referensi visual historis.

[Offline dan request](../evidence/local14/offline/results.json) · [Resource](../evidence/local14/resources/results.json) · [Penyimpanan](../evidence/local14/storage/results.json) · [Integritas](../evidence/local14/integrity/results.json) · [Berkas per templat](../evidence/local14/integrity/templates/results.json)

**Worker untuk naskah besar.** Pada proses browser baru dengan server asal dimatikan, 21/21 pemeriksaan lulus. Naskah 140.478 karakter dengan 180 paragraf diuji lewat Worker bertingkat dan jalur cadangan serial. Kesetaraan keluarannya berstatus PASS. HTML mandiri yang benar-benar diunduh berukuran 406.606 byte. 53 permintaan diamati pada fase luring.

[Hasil Worker bertingkat dan fallback](../evidence/local14/offline-large/results.json) · [Pengamatan jaringan Worker](../evidence/local14/offline-large/network.json)

## Performa terhadap RC6

Kontrak G09 memakai dua cohort Node dan dua cohort Chromium. Rasio membagi waktu kandidat dengan waktu RC6. Batas median 1,05× dan p95 1,10× berlaku pada setiap metrik.

| Cohort | Hitung ulang | Baris mentah | Metrik | Rasio median terbesar | Rasio p95 terbesar |
| --- | --- | --- | --- | --- | --- |
| Node 1 | PASS | 328 | 8 | 0,870× long/refreshMs | 0,944× long/refreshMs |
| Node 2 | PASS | 328 | 8 | 0,834× long/refreshMs | 0,840× long/refreshMs |
| Chromium 1 | PASS | 300 | 6 | 1,040× small/smallPreviewMs | 1,061× small/editPreviewMs |
| Chromium 2 | PASS | 300 | 6 | 1,009× small/smallPreviewMs | 1,083× small/editPreviewMs |

Untuk dokumen trigonometri, Node mengukur penyegaran inti dan Chromium mengukur kesiapan pratinjau. Tiap kolom waktu di bawah menggunakan milidetik.

| Cohort | n RC6 / kandidat | Median RC6 | Median kandidat | p95 RC6 | p95 kandidat | Rasio p95 |
| --- | --- | --- | --- | --- | --- | --- |
| Node 1 | 40 / 40 | 1.469,0 | 1.178,0 | 1.823,1 | 1.387,1 | 0,761× |
| Node 2 | 40 / 40 | 1.604,0 | 1.195,6 | 1.894,7 | 1.471,4 | 0,777× |
| Chromium 1 | 40 / 40 | 1.476,8 | 919,4 | 1.961,8 | 1.260,5 | 0,643× |
| Chromium 2 | 40 / 40 | 1.396,4 | 873,9 | 1.791,8 | 1.091,6 | 0,609× |

Status hitung ulang empat cohort **PASS**. Rincian per metrik menyertakan ukuran sampel, min, median, p95 dan maks. Baris mentah dapat mencakup pemanasan serta kontrol.

[Hitung ulang independen](../evidence/rc14/performance/cohort-recount.json) · [Kontrak benchmark](../tests/bench/performance-protocol.json) · [Diagnosis pengembangan](../evidence/rc14/performance/diagnostics/comparison.json)

## Kapasitas, progres dan pembatalan

Kolom waktu menampilkan nilai maksimum dari repetisi yang tersedia, dalam milidetik. Kolom heap menunjukkan puncak sampel heap JavaScript pada target halaman, dalam MiB. Memori native dan heap Worker berada di luar alat ukur ini.

| Seri | Bagian | Halaman aktual | Ulang | PDF lolos | Preview | Siap cetak | Hasil |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Formal | 6 | 12 | 5 | 5 | 377 | 1.353 | PASS |
| Formal | 30 | 52 | 5 | 5 | 774 | 3.828 | PASS |
| Formal | 118 | 201 | 5 | 5 | 1.623 | 17.174 | PASS |
| Diperluas | 6 | 12 | 5 | 5 | 302 | 1.565 | PASS |
| Diperluas | 30 | 52 | 5 | 5 | 677 | 3.919 | PASS |
| Diperluas | 59 | 101 | 5 | 5 | 887 | 6.353 | PASS |
| Diperluas | 118 | 201 | 5 | 5 | 1.536 | 18.510 | PASS |
| Diperluas | 295 | 501 | 5 | 5 | 5.345 | 27.952 | PASS |
| Diperluas | 590 | 1000 | 5 | 5 | 7.286 | 45.422 | FAIL |

| Seri | Bagian | Progres pertama | Jarak progres | Jeda UI | Kembali idle | Heap puncak (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| Formal | 6 | 110 | 282 | 180 | 32 | 21,6 |
| Formal | 30 | 44 | 421 | 231 | 77 | 24,4 |
| Formal | 118 | 127 | 546 | 326 | 386 | 61,2 |
| Diperluas | 6 | 135 | 441 | 252 | 112 | 22,0 |
| Diperluas | 30 | 73 | 483 | 218 | 119 | 24,5 |
| Diperluas | 59 | 51 | 566 | 339 | 124 | 40,6 |
| Diperluas | 118 | 68 | 889 | 516 | 231 | 46,9 |
| Diperluas | 295 | 82 | 1.502 | 854 | 491 | 89,7 |
| Diperluas | 590 | 236 | 2.613 | 1.097 | 866 | 138,7 |

Selisih heap pascapenutupan, dari repetisi pertama ke terakhir dalam MiB, tercatat pada seri formal 6 bagian (0,70), formal 30 bagian (0,56), formal 118 bagian (0,48), diperluas 6 bagian (0,70), diperluas 30 bagian (0,56), diperluas 59 bagian (0,50), diperluas 118 bagian (0,51), diperluas 295 bagian (0,37), diperluas 590 bagian (0,38).

| Seri | Bagian | Repetisi | Pemeriksaan di luar ambang |
| --- | --- | --- | --- |
| Diperluas | 590 | 3 | responsiveness, pratinjau 1.097 ms |
| Diperluas | 590 | 4 | responsiveness, pratinjau 1.044 ms |
| Diperluas | 590 | 5 | responsiveness, pratinjau 1.047 ms |

Dua rekaman diagnostik terpisah pada masukan 590 bagian mencatat jeda 1.188,3 dan 631,1 ms. Selama masing-masing jeda, browser menggunakan 549,81 dan 270,83 ms untuk menghitung tata letak. Kedua jeda terjadi sebelum HTML pratinjau dipasang ke iframe. Langkah perbaikan berikutnya adalah mengisolasi elemen editor yang memaksa perhitungan tata letak saat memasukkan sumber panjang, lalu mengulang rangkaian kapasitas dengan fixture dan ambang asli. Hasil keputusan tetap berasal dari 30 pengulangan resmi.

Batas kontrak untuk pratinjau 10.000 ms, siap cetak 60.000 ms, progres pertama 2.000 ms, jarak progres 5.000 ms, jeda event loop 1.000 ms dan kembali idle setelah batal 2.000 ms. Jumlah halaman mengikuti isi, perangkat dan setelan yang diuji.

[Repetisi formal](../evidence/rc14/performance/capacity.json) · [Enam ukuran](../evidence/rc14/performance/capacity-extended.json) · [Pemeriksaan PDF, memori dan ambang](../evidence/rc14/local-print-capacity/LOC-07.json) · [Ringkasan kapasitas lokal](../evidence/local14/capacity.json)

[Jejak Chromium tambahan pada pratinjau 590 bagian](../evidence/local14/capacity-diagnosis/summary.json)

## PDF, buku dan cakupan visual

Matriks cetak menjalankan 29 konfigurasi pada HeadlessChrome/156.0.8078.108. Pemeriksa membuka ulang 26 PDF ekspor dengan total 346 halaman. Pada 3 konfigurasi dengan karakter yang tidak didukung, studio memblokir ekspor resmi sesuai kontrak.

Suite cetak lintas browser menghasilkan 14 PDF dari 7 dokumen melalui Chromium dan Firefox, total 608 halaman. Dokumen terbesar berisi 195 halaman. Hash setiap PDF tercantum pada inventaris.

[Inventaris PDF lintas browser](../evidence/local14/platform/pdf-artifact-hashes.json)

| Kasus | Status | Halaman PDF | HTML buku (byte) | PDF (byte) | Blok teks dikonfirmasi | Judul dikonfirmasi |
| --- | --- | --- | --- | --- | --- | --- |
| headings-on | PASS | 621 | 2.592.423 | 2.554.225 | 438 | 219 |
| long-table-off | PASS | 590 | 2.531.053 | 2.359.508 | 2 | 1 |
| Sumber privat, default | PASS | 1.284 | 4.170.485 | 11.079.204 | 30.039 | 643 |
| paragraphs-off | PASS | 628 | 2.575.197 | 2.522.355 | 1.092 | 1 |
| paragraphs-on | PASS | 628 | 2.575.197 | 2.522.355 | 1.092 | 1 |
| single-paragraph-off | PASS | 600 | 2.520.201 | 2.270.453 | 3 | 1 |

Ekspor sumber privat mempunyai tiga hasil tersendiri. Receipt mencatat sidik jari keluaran dan hasil pembacaan kembali PDF fisik. Naskah dan hasil ekspor privat disimpan di luar paket publik.

| Keluaran privat | Ukuran dan SHA-256 |
| --- | --- |
| HTML dokumen | 4.187.118 byte · `8a80e9c43a60135a6be4b3d4bdd02113023e2426f84bf5aa3e2f8a2047699a4b` |
| HTML buku | 4.170.485 byte · `9557d65d205d307cd88dc264800a444c8ad0a44edbbd1eb0b05e943feddcd9f2` |
| PDF buku | 11.079.204 byte · `0a9ad02ba659137f20fd65a69b582c0f7c3f7d5ed414919cab7261cf2b606f28` |

Pencocokan lokal memverifikasi 3/3 byte-stream unduhan terhadap hash receipt.

Pemeriksaan visual buku publik mencakup 15 halaman sampel. Cakupan visual dinyatakan terpisah dari pemeriksaan struktural setiap halaman.

[Matriks PDF](../evidence/rc14/pdf/results.json) · [Receipt buku privat](../evidence/rc14/book/original-default.json) · [Ringkasan buku](../evidence/rc14/local-print-capacity/book-summary.json) · [Perbandingan keluaran privat](../evidence/rc14/local-print-capacity/private-export-crosscheck.json) · [Sampel visual publik](../evidence/rc14/pdf-review/visual-samples/visual-review-books.json)

## Browser, perangkat dan interaksi

Suite lintas mesin mencatat chromium:pass, firefox:pass, webkit:fail. Exit code 1.

Uji interaksi studio dijalankan pada HeadlessChrome/156.0.8078.108 dan firefox/161.0 di linux. Status pemeriksaan membedakan event yang dapat dibatalkan dari aksi yang diambil browser atau sistem operasi.

| Gerbang | Tindakan | Status kontrak | Perilaku terverifikasi | Dicadangkan browser | Kasus gagal |
| --- | --- | --- | --- | --- | --- |
| IG-01 | F12 | PASS | 12 | 1 | 0 |
| IG-02 | Inspector | PASS | 11 | 0 | 0 |
| IG-03 | Console | PASS | 11 | 0 | 0 |
| IG-04 | Pilih elemen inspector | PASS | 14 | 0 | 0 |
| IG-05 | Lihat sumber | PASS | 11 | 0 | 0 |
| IG-06 | Simpan halaman | PASS | 13 | 0 | 0 |
| IG-07 | Menu konteks | PASS | 9 | 1 | 0 |
| IG-08 | Seret dan jatuhkan | PASS | 7 | 0 | 0 |
| IG-09 | Seleksi teks | PASS | 9 | 0 | 0 |
| IG-10 | Cetak | PASS | 15 | 0 | 0 |
| IG-11 | Pilih semua | PASS | 14 | 0 | 0 |

WebKitGTK Linux berstatus **BLOCKED** pada pemeriksaan kapabilitas. Jumlah sesi browser yang dimulai pada probe ini 0. Pemeriksaan driver dan compositor dicatat di log platform. Windows, Safari pada macOS dan pembaca layar membutuhkan sesi perangkat target.

Tangkapan studio dan halaman cetak direkam pada 390 × 844, 1366 × 900 piksel. Pemeriksaan viewport berstatus PASS.

4 kombinasi build dan ukuran layar lulus uji editor. Pemeriksaan mencakup seleksi teks kanan-ke-kiri, Ctrl+A, input Jepang melalui IME, posisi kursor dan kesesuaian teks dalam unduhan proyek.

[Pengukuran editor dan pemeriksaan berkas proyek](../evidence/local14/responsive/large-source-editing.json)

Setelah pengguna membatalkan proses di dialog publikasi, studio melanjutkan pemeriksaan revisi aktif dan memverifikasi 52 halaman. Pengujian juga memeriksa pelepasan tampilan milik revisi sebelumnya.

[Pengujian proses cetak dan pembatalan](../evidence/local14/render/page-regressions.json)

[Interaksi per event](../evidence/local14/interaction/results.json) · [Firefox](../evidence/local14/interaction/firefox-results.json) · [WebKitGTK](../evidence/local14/platform/webkit-capability.json) · [Dokumen 390 px](../evidence/local14/responsive/doc-390.png) · [Halaman 390 px](../evidence/local14/responsive/pages-390.png) · [Dokumen 1366 px](../evidence/local14/responsive/doc-1366.png) · [Halaman 1366 px](../evidence/local14/responsive/pages-1366.png)

## Matriks keputusan

| Gerbang | Cakupan | Status | Gerbang | Cakupan | Status |
| --- | --- | --- | --- | --- | --- |
| G01 | Arsip dan identitas | PASS | G02 | Build bersih dan suite | PASS |
| G03 | Unduh HTML produksi | PASS | G04 | Wrapper dan clipboard | PASS |
| G05 | Rumus dan MathML | PASS | G06 | Integritas DOM | PASS |
| G07 | PDF campuran dan glyph | PASS | G08 | Kode saat paginasi | PASS |
| G09 | RC6 dan kandidat, dua mesin | PASS | G10 | Kapasitas, jeda, memori | PASS |
| G11 | Kontrol verifikasi | PASS | G12 | Clipboard target Windows | BLOCKED |
| G13 | Save/Cancel/Retry Windows | BLOCKED | G14 | Aksesibilitas dan perangkat | BLOCKED |
| G15 | Preview Cloudflare Pages | BLOCKED | G16 | Rollback dan promosi | BLOCKED |
| U01 | PDF buku dari sumber | PASS | U02 | Progres dan pembatalan | PASS |
| U03 | Statistik dokumen | PASS | U04 | Buku besar dan TOC | PASS |
| U05 | Berkas HTML dibuka kembali | PASS | U06 | Kontrol validator kapasitas | PASS |
| U07 | Urutan konten campuran | PASS | U08 | Nomor daftar cetak | PASS |

| Gerbang lokal | Cakupan | Status | Syarat yang masih terbuka atau lingkup |
| --- | --- | --- | --- |
| LOC-01 | Mesin lokal | PASS | — |
| LOC-02 | Request dan kerahasiaan isi | PASS | — |
| LOC-03 | Resource dokumen | PASS | — |
| LOC-04 | Instalasi dan restart offline | PASS | — |
| LOC-05 | Integritas dokumen dan masukan | PASS | — |
| LOC-06 | Penyimpanan dan pemulihan | PASS | — |
| LOC-07 | Kapasitas dan performa | FAIL | fullExtended FAIL |
| LOC-08 | Perangkat dan cetak native | BLOCKED | G12 BLOCKED, G13 BLOCKED, G14 BLOCKED, Pemeriksaan cetak dan target BLOCKED |
| LOC-09 | Distribusi statis | BLOCKED | G15 BLOCKED, G16 BLOCKED |
| LOC-10 | Penjualan manual | NOT_APPLICABLE | Operasi penjualan belum dipilih. Data pembayaran tetap di kontrak pemilik di luar editor. |
| LOC-11 | Lisensi offline | NOT_APPLICABLE | Lisensi dan periode akses belum dipilih. Seluruh mesin dapat dipakai secara lokal. |
| LOC-12 | Ketepatan klaim dan bukti | PASS | — |

LOC-10 dan LOC-11 mengikuti keputusan lingkup penjualan manual dan lisensi pemilik. Mesin dokumen lokal tetap tersedia tanpa login atau aktivasi daring.

**G12 · BLOCKED.** Host pengukuran Linux. Sesi Windows serta ekspor clipboard asli dari provider yang disyaratkan belum tersedia. Pengujian browser lokal memakai fixture terkontrol.

**G13 · BLOCKED.** Dialog Save A, Cancel, Retry dan Save B pada Windows belum dioperasikan; tidak tersedia dua berkas PDF yang disimpan dari dialog OS target. PDF otomatis lokal diperiksa terpisah.

**G14 · BLOCKED.** Belum tersedia sesi Windows dengan keyboard dan pembaca layar native serta rekaman ucapan, fokus, recovery dan roundtrip proyek.

**G15 · BLOCKED.** Receipt deployment preview Cloudflare Pages biasa, URL tetap, commit dan log build belum tersedia; tidak ada push/deploy dalam run ini.

**G16 · BLOCKED.** Pasangan deployment produksi asal/tujuan, otorisasi rollback, pemeriksaan pascarollback dan promotion independen belum tersedia; rollback belum dijalankan.

[Verifikasi 24 gerbang](../evidence/rc14/acceptance/all-gates.json) · [Gerbang lokal dan interaksi](../evidence/local14/release.json) · [Perangkat/hosting yang diperlukan](ACCEPTANCE_PERANGKAT_HOSTING.md)

## Riwayat pengukuran dan penyerahan

Percobaan RC14 `24344e55-035d-4551-ab0d-cf349242bda8` memakai source `82f3112c37af51895d143d2906f697b7e2d44a1d696af61edfcfd2813b3bf70a`. Percobaan dipertahankan sebelum koreksi pemeriksa jejak U03 dan penantian iframe pada E04, serta perubahan sumber bila terukur.

| Pemeriksaan | Percobaan tersimpan | Identitas laporan ini |
| --- | --- | --- |
| U03, pemeriksa statistik | FAIL | PASS |
| E04, sinkronisasi iframe | FAIL | PASS |

[Receipt percobaan](../evidence/rc14-attempts/82f3112c37af/README.json) · [Hasil pengukuran sebelumnya](../evidence/rc14-attempts/82f3112c37af/evidence_local14/attempt-results.json) · [Selisih source terarsip](../evidence/rc14-attempts/82f3112c37af/source-differences.patch) · [U03 sebelumnya](../evidence/rc14-attempts/82f3112c37af/evidence_rc14/acceptance/receipts/U03.json) · [Skenario studio sebelumnya](../evidence/rc14-attempts/82f3112c37af/evidence_rc14/user-suite/ui-e2e.json)

Percobaan RC14 `d4a5f2e0-056e-4b54-8f94-8801e02d653e` memakai source `2636f8041489b8a03ffaf921c55c3f5a2d4051ba1bcd9f11034be14925c29f6e`. Semua 30 ekspor menghasilkan PDF yang lolos pemeriksaan isi. Pada 501 halaman satu pengukuran melampaui batas progres pertama. Pada 1.000 halaman kelima pengulangan melewati setidaknya satu batas waktu. Bukti disimpan sebelum perubahan penjadwalan halaman, pelepasan tampilan lama dan penanganan masukan besar.

| Pemeriksaan | Percobaan tersimpan | Identitas laporan ini |
| --- | --- | --- |
| U03, pemeriksa statistik | PASS | PASS |
| E04, sinkronisasi iframe | PASS | PASS |

Pada percobaan ini, pemeriksaan isi PDF fisik lulus 30/30 kali. Sebanyak 24/30 pengukuran juga memenuhi seluruh ambang kapasitas. Per ukuran, jumlah yang memenuhi seluruh ambang adalah 5/5 pada 12 halaman, 5/5 pada 52 halaman, 5/5 pada 101 halaman, 5/5 pada 201 halaman, 4/5 pada 501 halaman, 0/5 pada 1000 halaman.

[Hitung ulang kapasitas percobaan tersebut](../evidence/rc14-attempts/2636f8041489/evidence_rc14/local-print-capacity/extended-recount.json)

[Receipt percobaan](../evidence/rc14-attempts/2636f8041489/README.json) · [Hasil pengukuran sebelumnya](../evidence/rc14-attempts/2636f8041489/evidence_local14/attempt-results.json) · [Selisih source terarsip](../evidence/rc14-attempts/2636f8041489/source-differences.patch) · [U03 sebelumnya](../evidence/rc14-attempts/2636f8041489/evidence_rc14/acceptance/receipts/U03.json) · [Skenario studio sebelumnya](../evidence/rc14-attempts/2636f8041489/evidence_rc14/user-suite/ui-e2e.json)

Percobaan RC14 `3ed3d63c-76a1-4851-b07c-357408cbab04` memakai source `03f3fa8c1d633ed9c69aaab6abe33e71ce47cb1687d5f786a7e7a470bf5cd2bd`. Pada G09, kedua kelompok Node dan Chromium kedua lulus. Chromium pertama gagal. Tiga pembacaan rumus mendahului pemuatan lengkap, dan rasio persentil ke-95 siap cetak trigonometri mencapai 1,212. Perbaikan menunggu dokumen aktif termuat sudah diuji pada salinan terpisah. Bukti kapasitas resmi dicadangkan untuk kandidat dengan perbaikan t…

| Pemeriksaan | Percobaan tersimpan | Identitas laporan ini |
| --- | --- | --- |
| U03, pemeriksa statistik | PASS | PASS |
| E04, sinkronisasi iframe | PASS | PASS |

G09 pada percobaan ini mencatat 1.262 eksekusi termasuk pemanasan. Hasil hitung ulang empat kelompok adalah 1 FAIL, 3 PASS. Putusan G09 percobaan ini FAIL.

[Sampel dan statistik historis G09](../evidence/rc14-attempts/03f3fa8c1d63/evidence_rc14/performance/cohort-recount.json) · [Diagnosis pembacaan rumus](../evidence/rc14-attempts/03f3fa8c1d63/diagnosis-preview-ready/matched.json)

[Receipt percobaan](../evidence/rc14-attempts/03f3fa8c1d63/README.json) · [Hasil pengukuran sebelumnya](../evidence/rc14-attempts/03f3fa8c1d63/evidence_local14/attempt-results.json) · [Selisih source terarsip](../evidence/rc14-attempts/03f3fa8c1d63/source-differences.patch) · [U03 sebelumnya](../evidence/rc14-attempts/03f3fa8c1d63/evidence_rc14/acceptance/receipts/U03.json) · [Skenario studio sebelumnya](../evidence/rc14-attempts/03f3fa8c1d63/evidence_rc14/user-suite/ui-e2e.json)

Percobaan RC14 `0104596d-1f4b-414c-9aca-a11404b31e83` memakai source `304aafce6f7ebafaaef2bd1dec18808fb74b096705f09ff8baefefde37d45626`. Lint menolak satu impor yang tidak dipakai pada uji regresi baru. Build pengembangan dan hasil uji yang sudah tersedia dipertahankan. Impor tersebut dihapus sebelum kualifikasi lengkap dimulai kembali.

[Receipt percobaan](../evidence/rc14-attempts/304aafce6f7e/README.json) · [Hasil pengukuran sebelumnya](../evidence/rc14-attempts/304aafce6f7e/evidence_local14/attempt-results.json) · [Selisih source terarsip](../evidence/rc14-attempts/304aafce6f7e/source-differences.patch)

Percobaan RC14 `803a887d-e2f8-4003-bd16-567f564b7cfb` memakai source `ec9b5bb2a41f6001d5bb4d88c2f60c27754b9f1fd5f7195f46c5b8aa8158b34b`. Skenario E04 lama mencari status siap saat callback native load baru mulai, padahal produk menunggu callback selesai untuk mengikat dokumen yang tepat. Eksekusi asli 32/33 tetap tersimpan. Koreksi hanya mengubah urutan observasi dalam tes. Pada dist identik, seluruh 33 skenario dan enam kontrol negatif lulus sebelum kualifikasi ulang.

| Pemeriksaan | Percobaan tersimpan | Identitas laporan ini |
| --- | --- | --- |
| U03, pemeriksa statistik | PASS | PASS |
| E04, sinkronisasi iframe | FAIL | PASS |

[Receipt percobaan](../evidence/rc14-attempts/ec9b5bb2a41f/README.json) · [Hasil pengukuran sebelumnya](../evidence/rc14-attempts/ec9b5bb2a41f/evidence_local14/attempt-results.json) · [Selisih source terarsip](../evidence/rc14-attempts/ec9b5bb2a41f/source-differences.patch) · [U03 sebelumnya](../evidence/rc14-attempts/ec9b5bb2a41f/evidence_rc14/acceptance/receipts/U03.json) · [Skenario studio sebelumnya](../evidence/rc14-attempts/ec9b5bb2a41f/evidence_rc14/user-suite/ui-e2e.json)

RC13 merupakan referensi historis. ZIP sumber dan audit yang digunakan pada awal pekerjaan mempunyai identitas berikut.

| Masukan historis | SHA-256 |
| --- | --- |
| PAPERFORMA_RC13_AUDIT_DAN_ARSITEKTUR_LOKAL_20261129.zip | `aa6bf05475da31263ef0f941f50fe8335f6c5a7193f01f2e77e4d4c2013cd239` |
| PAPERFORMA_STATIC_3.0.0-rc.13_KANDIDAT_NO_GO.zip | `d09e731be69dc7ce501beb4c2dd9ef201c832746ba93b3695ea515f4f85d6b92` |

Distribusi statis memakai direktori `dist/`. Instalasi pertama memerlukan origin yang dapat dijangkau dan kapasitas cache browser yang cukup. Penggunaan luring dimulai setelah studio menyatakan instalasi lengkap. Simpan cadangan proyek sebelum menghapus data situs atau berganti profil browser.

[Mulai dari sini](../README_MULAI_DI_SINI.md) · [Pemasangan, update dan pemulihan](local/OFFLINE.md) · [Deployment dan rollback Cloudflare Pages](DEPLOY_CLOUDFLARE.md) · [Status untuk melanjutkan](../evidence/local14/STATUS_PEKERJAAN.json) · [Laporan historis RC13](RELEASE_REPORT_RC13.md)
