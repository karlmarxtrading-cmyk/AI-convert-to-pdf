# PaperForma RC13

**Laporan penuntasan dan keputusan rilis**

Versi 3.0.0-rc.13 · 29 November 2026

Tiga cacat audit RC12 sudah diperbaiki. Kode dan clipboard mempertahankan baris kosong hingga ekspor. Pemeriksa kuota menolak dua bentuk input 42 juta piksel sebelum decode. Kualifikasi berikut menggunakan satu identitas source dan distribusi.

| Keputusan | Hasil |
|---|---|
| A · Kandidat teknis | Selesai sebagai kandidat untuk ditinjau. Source, dist, tes, laporan dan bukti tersedia. |
| B · Production ready | **NO_GO**. 18 PASS, 1 FAIL, 5 BLOCKED, 0 NOT_RUN. G09 gagal pada p95 pratinjau trigonometri. Lima gerbang lain memerlukan bukti perangkat atau deployment. |
| C · Publikasi | Belum dipublikasikan. Tidak ada push, deployment, rollback atau promosi kandidat ini. |

Suite dari ekstraksi bersih menghasilkan **730 tes lulus** (690 Vitest, 14 Node dan 26 kontrak). Build produksi menghasilkan 184 berkas distribusi identik. Uji tambahan menghasilkan 29 PDF pada 30 percobaan. Untuk dokumen 999 halaman, empat dari lima ekspor selesai, dengan waktu siap cetak 127–187 detik.

| Identitas putaran final | SHA-256 atau UUID |
|---|---|
| Putaran | `c667e9c0-8c41-438f-9e8d-dcc85541f2b9` |
| Source | `60c73f8b68110e4270009fb5007caa4afa7c22abff34c32c8862f79b642fe8b2` |
| Distribusi | `d8f75198693dbaa0afd7713f3fb0f6f1a9f091306f730bfdaec3282c275b05d3` |
| Lockfile | `48ff325e2a38752d9e1e3a2cf9450a9bad5f47b85a6b19094ba1d8db3c1c881b` |

---

## Dari arsip RC12 ke RC13

Kandidat ini berasal dari ZIP source asli. Seluruh 2.935 checksum RC12 cocok. Paket audit pendamping berisi 57 berkas dan laporan 15 halaman. Hash SHA-256 sumber asli adalah `cd656b9aedea29fa7fec6996970b41a15ddbc2d803cf68b275205ca57ed9d5ff`; hash arsip audit adalah `b772d70796e7e46be22f0f84448407109ac749da0305d733075a4b5cafabcd75`.

Audit RC12 mencatat 702 tes lulus dan putusan 19 PASS, 5 BLOCKED. Meski suite itu hijau, sebuah blok kode dengan satu LF di awal memblokir ekspor. Konversi clipboard juga membuang dua LF di akhir tanpa peringatan, sementara raster di dalam SVG luput dari batas piksel. RC13 menambah acuan dari sumber untuk ketiga jalur tersebut.

Build memakai Node 24.22.3 dan npm 11.19.1. Pemeriksaan fisik memakai Python 3.12.14, Pandoc 3.1.11.1, Poppler 26.05.0 dan PyMuPDF 1.26.6 dari toolchain terkunci. Versi serta hasil uji fungsi dicatat di `evidence/rc13-work/release-prerequisites/locked-verifier.json`.

### Cara membaca bukti

Lokasi di bawah merujuk ke root ZIP kandidat. Laporan Markdown di folder `docs/` memuat tautan relatif ke bukti yang menyertainya.

| Lokasi di dalam ZIP | Isi |
|---|---|
| `evidence/rc13/acceptance/` | Identitas putaran, observasi proses, fakta, receipt, dan putusan verifier. |
| `evidence/rc13-work/` | Reproduksi dokumen, kontrol gambar, log pengujian, diagnosis dan cakupan browser. Periksa fingerprint atau nama putaran ketika membandingkan eksperimen. |
| `evidence/rc13-attempts/` | Putaran RC13 terdahulu beserta kegagalan yang mendorong revisi. |
| `examples/rc13/` | HTML dan PDF dari fixture publik. Naskah privat serta turunannya berada di luar paket. |
| `release/`, `dist/`, `SHA256SUMS` | SBOM, notices, keluaran statis dan checksum per berkas. |

Acuan isi diperoleh dari dokumen asli sebelum konversi. Pemeriksa PDF menilai teks, urutan, font atau posisi sesuai kasus. Pemeriksaan visual dilakukan pada halaman sampel yang tercatat. Bukti perangkat dan deployment mempunyai persyaratan tersendiri. [Ledger putaran](../evidence/rc13/LEDGER.json) · [Matriks dan hasil pengukuran](../evidence/rc13/acceptance/all-gates.json).

---

## Keutuhan blok kode

**DOC-01 · baris pertama hilang.** Pada RC12, parser Markdown mempertahankan LF sebelum huruf `x`. Normalisasi HTML berikutnya menghabiskan LF itu ketika memproses PRE dan CODE. Pada raw PRE yang sudah diparse, serialisasi dan parsing ulang juga dapat menghilangkan satu LF lagi. Pemeriksa integritas kemudian menemukan perbedaan dan menolak ekspor HTML serta cetak.

Pada RC13, renderer memberi normalizer LF struktural yang memang dikonsumsi parser. Teks raw PRE yang sudah diparse dan masih diawali LF dibungkus dengan elemen netral. Pembandingan berlangsung pada teks DOM sebenarnya, termasuk tab dan spasi. Menghapus satu LF dari hasil dengan sengaja masih memicu penolakan.

**DOC-02 · baris terakhir hilang saat menempelkan kode.** Handler PRE bawaan konverter membuang LF akhir. Pemeriksa lama membandingkan rumus dan struktur tabel, tetapi belum mencatat teks setiap PRE. Akibatnya, blok clipboard yang berakhir dengan dua LF dapat keluar sebagai satu huruf dan tetap memperoleh status lulus.

Konverter baru mempertahankan teks PRE dan label bahasa. Pemeriksa membandingkan setiap blok, sesuai urutannya, dengan HTML yang sudah disanitasi sebelum konversi. Tanda rumus yang berada secara harfiah di dalam kode diperlakukan sebagai kode. Entitas carriage return literal `&#13;` yang tidak dapat dipertahankan memicu `CLIPBOARD_INTEGRITY`. HTML asal dan teks editor tetap tersedia untuk ditinjau.

| Bukti | Hasil |
|---|---|
| Oracle sumber | 60 blok untuk DOC-01. Untuk DOC-02, DOM asal dibandingkan langsung dengan AST, preview, HTML mandiri, serta kedua payload cetak. |
| Dokumen campuran | Cakupan meliputi fence berlabel dan tanpa label, raw PRE/PRE-CODE, tab, spasi, baris kosong, heading, rumus, tabel dan hard break. |
| Chromium Linux | Impor melalui UI, pratinjau, HTML unduhan dibuka luring, cetak biasa dan buku. Keenam halaman dua PDF khusus regresi diperiksa secara visual pada putaran pertama. Enam raster dari putaran final identik piksel demi piksel. |
| Perubahan utama | `src/core/render.ts`, `src/core/clipboard.ts`, `src/core/clipboard-fidelity.ts`. Diagnosis dan log tersedia di `evidence/rc13-work/doc01/` dan `doc02/`. |

Bukti native pada identitas akhir ada di `evidence/rc13-work/doc01/native-final-60c7/result.json` dan `pdf-page-comparison.json`.

---

## Batas piksel pada gambar SVG

**SEC-01 · anggaran gambar.** Audit RC12 mendokumentasikan penolakan PNG 7.000 × 6.000 ketika diunggah langsung. Ketika data yang sama menjadi isi SVG 32 × 32, RC12 menerima aset dan mencatat nol piksel. Temuan tersebut menyangkut pemeriksaan kuota sebelum decode. Audit tidak melaporkan hasil pengukuran crash atau kerusakan data.

RC13 memakai pemeriksaan ukuran byte, encoding, MIME, signature, dimensi header dan jumlah piksel pada referensi raster di elemen SVG `image`. Data PNG, JPEG, GIF dan WebP yang didukung diperiksa sebelum menjadi URL aset. Proyek menerapkan perhitungan yang sama pada penyimpanan, impor ZIP, pembukaan ulang `.pfproj`, renderer dan Worker.

| Aturan | Kebijakan RC13 |
|---|---|
| Satu aset | 10 MiB. Raster maksimum 16.384 piksel per sisi dan 40 juta piksel. Jumlah raster unik di satu SVG juga dibatasi 40 juta piksel. |
| Satu proyek | 200 juta piksel. Pemakaian berulang satu path aset dihitung sekali. Dua entri aset berbeda sama-sama memakai kuota. |
| SVG | Hingga 256 referensi raster. Konten yang tidak dapat diperiksa, termasuk bentuk embedding CSS tertentu, ditolak secara eksplisit. |

**Pengukuran dengan berkas audit asli.** Dua input asli diperiksa terhadap RC13 pada batas produksi 40 juta piksel. PNG dan SVG masing-masing menghasilkan `IMAGE_PIXELS_EXCEEDED` sebelum decode. Log menyimpan hash kedua input serta hasil pengecekan.

**Kontrol positif di browser.** Chromium memuat dua raster asli berukuran 7 × 1 dan 8 × 1 melalui `href` dan `xlink:href`. Dimensi, byte raster, warna sampel piksel, serta teks alternatif cocok setelah unggah, buka ulang proyek di konteks browser baru, dan buka ekspor HTML luring. Regresi otomatis juga memeriksa kuota proyek gabungan dan alias aset.

Perubahan utama berada di `src/core/assets.ts`, `projects.ts`, `zip.ts`, `render.ts`, modul Worker serta kuota raster diagram. Berkas `evidence/rc13-work/sec01/temuan.md`, `production-limit.log` dan `native-safe-60c7/result.json` memuat hasil terperinci.

---

## Cetak Firefox dan pemeriksaan memori

**Firefox ESR 153.7 di Linux.** Pada putaran pertama, tujuh PDF Chromium memenuhi pemeriksaan teks. PDF Firefox ESR yang dihasilkan dari dokumen yang sama kehilangan pemetaan Unicode untuk sebagian glif. Beberapa tanda sama dengan dan angka terlihat benar saat halaman dibaca, tetapi salin atau pencarian teks mengembalikan karakter pengganti. Pemeriksaan terhadap tabel Unicode dalam PDF dan kontrol HTML polos menempatkan masalah pada keluaran cetak Firefox tersebut.

Tiga dokumen uji yang sama dibuka lagi tanpa mengubah byte HTML. Pada ESR 153.7, 14 halaman menghasilkan 1.095 karakter pengganti. Pada Firefox 161.0, seluruh teks dan sel yang diperiksa cocok, dengan nol karakter pengganti. Ini membatasi klaim kompatibilitas menurut versi dan jalur keluaran. Catatan teknis Mozilla mengenai OpenType dan pemetaan teks PDF tersedia pada [Bug 2077680](https://bugzilla.mozilla.org/show_bug.cgi?id=2077680).

RC13 memberi petunjuk sebelum cetak biasa maupun buku pada keluarga Firefox Linux 153 yang terukur. Untuk PDF yang akan disalin atau dicari, petunjuk menyebut Firefox 161 atau Chromium yang telah diuji. Dokumen sumber dan ekspor HTML tetap dapat digunakan.

**Perbaikan alat penguji.** Pengujian memori membuat enam layout berurutan, lalu memeriksa heap, jumlah iframe dan status integritas. Fixture lama sengaja memuat dua karakter Unicode privat. Aplikasi menolak penerbitannya sebagaimana disyaratkan, tetapi penguji memori justru mengharuskan dokumen itu lolos. Untuk pengujian memori, RC13 menggunakan pasangan fixture printable yang sudah tersedia dengan struktur dan beban layout yang sama. Kasus negatif karakter privat diuji tersendiri. Ambang pertumbuhan heap dan persyaratan integritas tetap berlaku.

**Dependensi.** Seluruh 439 entri paket di lockfile identik dengan RC12. Metadata versi aplikasi berubah menjadi RC13. Pemeriksaan npm pada cakupan penuh dan produksi melaporkan nol advisory pada saat pengujian. Paged.js 0.4.3 tetap membawa dua dependensi transitif deprecated, `@babel/polyfill@7.12.1` dan `core-js@2.6.12`. MAINT-01 tercatat sebagai pekerjaan pemeliharaan. SBOM dan notices tersedia di `release/`.

---

## Respons saat mencetak dokumen panjang

Pada putaran RC13 pertama, U02 gagal pada ambang jeda maksimum 1.000 milidetik. Pengulangan tanpa tugas berat lain mengonfirmasi masalah itu. Penelusuran browser menunjukkan dua sumber waktu tunggu. Saat mengukur tabel dan gambar, browser ikut menghitung tata letak seluruh paragraf biasa. Menjelang akhir, penghitungan dan pemberian label nomor halaman memicu penghitungan ulang gaya pada ratusan halaman sekaligus. Selama jeda, klik Batal baru bisa diproses sesudah pekerjaan selesai.

RC13 mengukur kotak yang memerlukan geometri tanpa menata setiap baris paragraf biasa pada tahap pengukuran awal. Teks lengkap ikut dipaginasi pada tahap berikutnya. Setelah selesai, aplikasi melepas pemantau ukuran Paged.js yang sudah tidak diperlukan. Penomoran dan pembukaan ulang dokumen untuk pemeriksaan dibagi menjadi kelompok 32 halaman. Pemeriksa konten, font, geometri dan halaman akhir tetap dijalankan sesudah seluruh kelompok terlihat.

Pada percobaan terarah, jeda maksimum sampai fase halaman terverifikasi mencapai 251,6 ms untuk dokumen 628 halaman. Regresi fisik menggunakan cetak biasa pada sumber publik dan memeriksa nomor setiap footer serta kedudukan seluruh 217.844 token terhadap Markdown asal. Pada putaran final, kedua rangkaian 11 tahap lulus U02. Jeda maksimum adalah 323,4 ms pada dokumen standar dan 508,4 ms pada dokumen besar. Waktu maksimum dari Batal hingga kembali siap adalah 42,4 ms dan 142,9 ms. Batasnya masing-masing 1.000 ms untuk jeda dan 2.000 ms untuk pembatalan.

Perubahan berada di `src/render/paginate.ts`, `src/render/print-client.ts` dan `print.html`. Kasus permanen `tests/e2e/rc13-large-print.mjs` membuka kembali HTML yang diratakan, mencetaknya dan membandingkan hasil PDF terhadap sumber. Log siklus hidup dan hasil cetak tersedia di `evidence/rc13/lifecycle/` serta `evidence/rc13-work/release-prerequisites/`.

---

## Menyesuaikan pratinjau dengan lebar layar

Kandidat kedua memperbaiki pembatalan cetak dan menghasilkan seluruh 15 PDF kapasitas sesuai pemeriksa isi. Satu dari lima pengulangan dokumen 201 halaman menghasilkan jeda antarmuka 1.183 ms, di atas batas 1.000 ms. Empat pengulangan lain tercatat pada 897, 790, 992 dan 947 ms. Status G10 untuk putaran tersebut tetap FAIL dalam riwayatnya.

Trace menemukan penyebab pada saat pengguna membuka halaman hasil layout. Untuk menyesuaikan lebar panel, aplikasi memakai CSS `zoom` pada tumpukan halaman. Chromium menghitung ulang gaya dan layout sampai 23.720 objek meskipun posisi teks setiap lembar telah diverifikasi. Sebuah pengukuran dengan instrumentasi ringan mencatat jeda 3.333 ms. Pengukuran diagnosis ini mempunyai kondisi beban berbeda dari lima pengulangan resmi.

RC13 menampilkan tumpukan halaman dengan transformasi skala pada layar dan memberi wadah gulir tinggi sesuai ukuran tampilan. Konten dan ukuran kertas tetap mengikuti hasil paginasi. Pada lebar 1.100, 520 dan 320 piksel, ukuran setiap lembar cocok dalam 0,02 piksel. Klik tautan, target anchor, dan gulir sampai halaman terakhir berhasil. PDF pembanding tetap 201 halaman dengan teks hasil ekstraksi identik sebanyak 678.916 byte. Seluruh 68.384 kata pada kedua PDF mempunyai teks dan koordinat yang sama. Pengujian posisi dan waktu pada build akhir dicantumkan bersama hasil G10.

Pengujian produksi di Chromium juga memeriksa keadaan saat panel tersembunyi pada akhir paginasi, kemudian dibuka. Lebar panel 1.100, 520, 320, 240 dan 200 piksel diuji. Pada 200 piksel, pengguna dapat menggulir secara horizontal untuk melihat lembar yang sudah mencapai skala minimum 0,30.

---

## Menyunting ulang setelah memeriksa halaman

Pada putaran ketiga, perubahan skala layar meluluskan kelima pengulangan layout 201 halaman. Satu pengulangan masih melampaui batas satu detik ketika pengguna kembali menyunting naskah. Uji resmi mencatat 1.090 ms pada sunting ulang. Pengujian langsung kemudian mereproduksi jeda 1.388 ms dengan satu ketukan tombol di akhir teks. Kedua hasil disimpan sesuai metode pengukurannya.

Saat panel Halaman aktif, perubahan teks memicu pembuatan pratinjau dan paginasi revisi berikutnya. Fungsi penyiapan cetak masih menyusun pemeriksaan isi Markdown di utas antarmuka untuk sumber 570.616 karakter. Dalam trace, setter teks memerlukan 17 ms dan handler input sekitar 60 ms. Jeda lebih panjang muncul sesudah penyusunan dokumen, ketika pemeriksa cetak menghitung ulang model sumber.

Pada percobaan perbaikan, aplikasi memakai Worker pemeriksa integritas yang sudah tersedia untuk dokumen menengah. Pada ketukan yang sama, jeda terpanjang dalam pengukuran terarah turun menjadi 267 ms. Uji pembanding 145.136 byte menghasilkan 52 halaman terverifikasi pada kedua versi. Semua 351 blok yang diproyeksikan mempunyai urutan dan isi identik. Pembatalan dan revisi baru saat proses berjalan membuang hasil lama serta mempertahankan teks editor. Pengamatan ini dilengkapi hasil formal G10 pada putaran terakhir.

---

## Cakupan perangkat dan penggunaan sehari-hari

| Lingkungan | Alur yang diperiksa | Batas pembuktian |
|---|---|---|
| Chromium 156, Linux | Studio produksi melalui HTTP lokal, keyboard, viewport seluler, unggah, edit, pratinjau, simpan proyek, unduh HTML, buka luring dan cetak headless. | Keluaran PDF otomatis dan interaksi browser lokal. |
| Firefox 161, Linux | Pengujian lintas browser dan pemeriksaan teks serta sel pada keluaran PDF. | Versi browser dan sistem operasi ini. Pada Firefox ESR 153.7 Linux, ada pembatasan salin teks PDF. |
| WebKitGTK 2.54.3, Linux | MiniBrowser dan driver disiapkan. Weston berhasil menyiapkan output virtual. Pembuatan soket grafis Unix ditolak `EPERM`. | Pengujian aplikasi pada mesin ini belum dapat dijalankan. |
| Windows, provider AI, dialog OS dan pembaca layar | Fixture, formulir pengumpulan dan prosedur tersedia dalam ZIP. | Perlu clipboard asli, dua PDF dari dialog Save/Cancel/Retry, serta catatan ucapan dan fokus dari perangkat target. |

Uji lintas template memakai kombinasi empat template dan dua bahasa. Prosedurnya membuka berkas lewat studio produksi, menyunting melalui keyboard, memeriksa pratinjau, menyimpan `.pfproj`, membuka ulang di konteks browser terpisah, dan membuka HTML hasil unduhan dalam kondisi luring. Acuan memeriksa isi sumber publik, rumus, baris terpisah dan tabel.

Uji antarmuka dan pemeriksaan fisik PDF mempunyai cakupan berbeda. Pengukuran ruang kerja pada layar kecil memeriksa tab input/pratinjau/pengaturan dan lebar halaman. Penilaian visual PDF mengikuti daftar halaman yang memang dirasterisasi atau dibandingkan dengan halaman acuan.

---

## Hasil pengujian antarmuka dan keluaran PDF

| Suite | Kasus | Lulus | Gagal |
|---|---|---|---|
| Skenario UI Chromium | 33 | 33 | 0 |
| Pemeriksaan PDF dan memori, dua browser | 8 | 8 | 0 |
| Smoke build statis | 12 | 12 | 0 |
| Template × bahasa, simpan dan buka luring | 8 | 8 | 0 |

Matriks PDF resmi menjalankan **29 pekerjaan** pada 24 pengaturan. Chromium menulis 26 PDF dan menolak 3 masukan dengan karakter privat sesuai kontrak. 924 dari 924 cuplikan rumus cocok dengan acuan. Pemeriksaan kode mencakup 112 baris, indentasi, baris kosong, label dan lanjutan antarhalaman.

Pemeriksa lintas mesin memeriksa teks 608 halaman dari 14 PDF fisik pada Chromium dan Firefox. Matriks Chromium membandingkan semua 74 halaman acuan. Indeks visual tersendiri memuat 56 sampel halaman dari 26 PDF matriks dan 5 buku publik. Untuk kelima buku, 15 halaman yang diraster ulang identik dengan halaman yang telah ditinjau secara visual.

| Mesin pada suite lintas browser | Hasil |
|---|---|
| Chromium HeadlessChrome/156.0.8078.108 | pass |
| Firefox firefox/161.0 | pass |
| webkit | fail |

Rincian kasus ada di `evidence/e2e-results.json`, `evidence/pdf-verification.json`, `evidence/cross-browser.json` dan `evidence/rc13/pdf/coverage.json`. Pengulangan serta kegagalan percobaan terdahulu dipisahkan sesuai identitasnya.

---

## Kapasitas dan waktu respons

G10 menjalankan tiga ukuran, masing-masing lima kali. Jumlah halaman adalah hasil PDF yang dicetak pada pengaturan fixture. Batas formal meliputi jeda event loop maksimum 1.000 ms, pembatalan 2.000 ms, waktu siap cetak 60 detik dan kenaikan heap setelah menutup proyek kurang dari atau sama dengan 8 MiB.

| Bagian | Halaman | Ulang | Jeda layout maks. (ms) | Batal maks. (ms) | Memenuhi semua SLA |
|---|---|---|---|---|---|
| 6 | 12 | 5 | 243 | 138 | 5 |
| 30 | 52 | 5 | 319 | 82 | 5 |
| 118 | 201 | 5 | 418 | 225 | 5 |

Status G10 akhir **PASS**. Nilai heap adalah sampel heap JavaScript dari target browser. Pengukuran tersebut tidak mencakup semua memori native atau Worker.

---

## Uji kapasitas tambahan sampai sekitar 1.000 halaman

Perintah standar `npm run test:perf` memakai build QA Chromium pada enam ukuran, masing-masing lima kali. Pembanding mengukur keutuhan layout, ekspor PDF fisik, waktu awal dan antarpemberitahuan progres, penyuntingan, pembatalan, respons antarmuka dan heap yang teramati. Gerbang G10 memakai tiga ukuran tersendiri pada putaran resminya.

| Bagian | Halaman | Ulang | PDF terverifikasi | Semua batas per ulang | Kendala (jumlah) |
|---|---|---|---|---|---|
| 6 | 12 | 5 | 5 | 5 | — |
| 30 | 52 | 5 | 5 | 5 | — |
| 59 | 101 | 5 | 5 | 5 | — |
| 118 | 201 | 5 | 5 | 5 | — |
| 295 | 500 | 5 | 5 | 4 | progres pertama (1) |
| 590 | 999 | 5 | 4 | 0 | siap cetak (4), jeda antarprogres (4), respons antarmuka (4), progres pertama (2), tren heap belum terukur, percobaan tidak tuntas (1) |

**Hasil perintah FAIL.** 29 dari 30 pengulangan menghasilkan PDF dari layout terverifikasi. 24 pengulangan memenuhi semua batas per percobaan. Pemeriksaan tren heap tambahan membandingkan memori setelah proyek ditutup dari pengulangan pertama sampai kelima pada setiap ukuran. Pada dua ukuran terbesar, waktu siap cetak terlama tercatat 59,5 detik (500 halaman) dan 187,4 detik (999 halaman).

Pada dokumen 999 halaman, pengulangan ke-2 mencatat pratinjau 8.549 detik, lalu `Waiting failed`. Waktu layout berikutnya, PDF dan heap setelah tutup tidak tercatat. Tiga pengulangan sesudahnya berhasil mengekspor PDF. Empat pengulangan yang tuntas melampaui batas siap cetak 60 detik dan jeda antarprogres 5 detik.

Kolom PDF menghitung keluaran yang berhasil diekspor setelah lolos pemeriksa konten. Kolom batas menghitung pengulangan yang juga memenuhi seluruh ambang waktu dan memori per percobaan. Galat menghentikan pencatatan tahap berikutnya. Durasi yang hilang disajikan sebagai data tidak lengkap. Sampel dan durasi per tahap ada di `evidence/perf-matrix.json`.

---

## Performa dibandingkan dengan RC6

Dua cohort Node dan dua cohort Chromium membandingkan RC13 dengan RC6 asli. Setiap metrik memakai 40 pasangan ukur sesudah warmup. Urutan A/B ditentukan protokol. Rasio kandidat terhadap RC6 harus ≤ 1,05 untuk median dan ≤ 1,10 untuk p95 pada setiap metrik di setiap cohort.

| Cohort | Baris mentah | Metrik | Rasio median maks. | Rasio p95 maks. | Hasil |
|---|---|---|---|---|---|
| node-1.json | 328 | 8 | 0.895 | 0.919 | PASS |
| node-2.json | 328 | 8 | 0.857 | 0.829 | PASS |
| recovery-cohort-1.json | 300 | 6 | 1.011 | 0.992 | PASS |
| recovery-cohort-2.json | 300 | 6 | 1.012 | 1.215 | FAIL |

Perhitungan independen atas sampel mentah menghasilkan **FAIL**. Rasio maksimum dalam dua kolom dapat berasal dari metrik yang berbeda.

Metrik yang melewati ambang tercantum di bawah.

| Cohort | Metrik | Median | p95 |
|---|---|---|---|
| recovery-cohort-2.json | trig/previewMs | 1.008 | 1.215 |

Pada kohor Chromium kedua, median pratinjau trigonometri adalah 1.472,55 ms pada RC13 dan 1.460,50 ms pada RC6. p95 RC13 tercatat 2.184,30 ms, sedangkan p95 RC6 1.797,20 ms. Ambang RC13 sebesar 1.976,92 ms terlampaui 207,38 ms. Pada kohor Chromium pertama, rasio p95 metrik yang sama adalah 0,765. Enam pengamatan native tambahan belum menemukan tahap RC13 yang secara konsisten menjelaskan selisih tersebut. Lihat [diagnosis G09](../evidence/rc13-work/g09-diagnostic/temuan.md).

Lihat [hasil perhitungan ulang](../evidence/rc13/performance/cohort-recount.json) dan [protokol pengukuran](PERFORMANCE_REPORT.md). Mesin lain dapat menghasilkan waktu absolut berbeda.

---

## Cetak buku dan keutuhan dokumen besar

Pengujian mengimpor sumber melalui UI produksi, membuka HTML mandiri secara luring dan memeriksa PDF fisik. Pemeriksa membandingkan barisan blok, heading, sel, penanda kosong, batas kata, nomor halaman dan isi akhir dengan oracle independen berbasis Pandoc.

| Dokumen | Halaman | Blok teks cocok / sumber | Batas kata hilang / diperiksa | Akhir |
|---|---|---|---|---|
| Naskah privat asli | 1.284 | 30.039 / 30.039 | 0 / 172.188 | Cocok |
| Paragraf tanpa daftar isi | 628 | 1.092 / 1.092 | 0 / 216.758 | Cocok |
| Paragraf dengan daftar isi | 628 | 1.092 / 1.092 | 0 / 216.758 | Cocok |
| Heading dengan daftar isi | 621 | 438 / 438 | 0 / 217.412 | Cocok |
| Satu paragraf panjang | 600 | 3 / 3 | 0 / 217.847 | Cocok |
| Tabel panjang | 590 | 2 / 2 | 0 / 217.848 | Cocok |

Naskah privat asli berukuran 1.659.854 byte. Pemeriksaan menghasilkan hitungan dan hash yang dapat disertakan dalam paket tanpa menyertakan naskah atau hasil ekspornya. Data setiap kasus ada di `evidence/rc13/book/`. Pengujian luring memeriksa isi dan target tautan internal.

Pada cetak biasa, kasus permanen memakai dokumen publik dengan token unik dan memeriksa setiap nomor halaman 1–628. Seluruh 217.844 token cocok. Hasil rinci tersimpan di `evidence/rc13-work/release-prerequisites/fourth-U/ordinary-large-print.json`.

---

## Gerbang produk dan kinerja

| Gerbang | Yang diperiksa | Putusan |
|---|---|---|
| G01 | Identitas arsip dan manifest sumber | PASS |
| G02 | Ekstraksi bersih, build, tes dan HTTP | PASS |
| G03 | Unduhan HTML empat template | PASS |
| G04 | Wrapper, prosa dan struktur | PASS |
| G05 | Rumus, mode, KaTeX dan MathML | PASS |
| G06 | Penolakan perubahan isi | PASS |
| G07 | Teks, glif dan font PDF | PASS |
| G08 | Kode lintas halaman dan indentasi | PASS |
| G09 | Performa terhadap RC6 dalam empat cohort | FAIL |
| G10 | Kapasitas, respons, pembatalan dan memori | PASS |
| G11 | Kontrol negatif verifier | PASS |

Keputusan diambil oleh verifier dari observasi dan fakta pada putaran final. Untuk setiap gerbang, `evidence/rc13/acceptance/receipts/` menyimpan bukti atau alasan statusnya. Sampel mentah kinerja tersedia di `evidence/rc13/performance/`.

---

## Gerbang perangkat, hosting dan buku

| Gerbang | Yang diperiksa | Putusan |
|---|---|---|
| G12 | Clipboard penyedia pada Windows | BLOCKED |
| G13 | Dialog cetak sistem pada Windows | BLOCKED |
| G14 | Keyboard, fokus, recovery dan pembaca layar | BLOCKED |
| G15 | Deployment HTTPS preview biasa | BLOCKED |
| G16 | Rollback produksi dan otorisasi promosi | BLOCKED |
| U01 | Cetak buku melalui UI | PASS |
| U02 | Respons, pembatalan dan pembersihan | PASS |
| U03 | Akuntansi percobaan dan fase layout | PASS |
| U04 | Keutuhan PDF enam buku besar | PASS |
| U05 | Navigasi dan isi HTML luring | PASS |
| U06 | Penolakan bukti kapasitas kontradiktif | PASS |
| U07 | Urutan dan konteks mode TeX | PASS |
| U08 | Nomor fisik daftar berurut | PASS |

**A07 — BLOCKED.** Pencatatan penerimaan menunggu 24 PASS. **A08 — NOT_RUN.** Rehearsal Cloudflare menunggu bukti penerimaan lengkap dan akses ke proyek tujuannya. Keduanya dicatat terpisah dari hitungan 24.

---

## Menjalankan kandidat dan melanjutkan penerimaan

Ekstrak ZIP ke direktori baru. Root yang benar langsung berisi `package.json`, `package-lock.json`, `dist/`, dan `SHA256SUMS`. Gunakan Node 24.22.3 dan npm 11.6.0 sampai 11.x. Di Git Bash atau Linux, jalankan dari root.

```bash
sha256sum --quiet -c SHA256SUMS
npm ci --include=dev && npm run build:pages && npm run preview
```

Folder `dist/` memuat aplikasi statis produksi. Build QA memiliki kait pengujian tersendiri. Untuk membaca kembali putusan, aktifkan toolchain pada `docs/TOOLCHAIN.md` lalu jalankan `npm run verify:release`. Keluaran `NO_GO` memakai exit 1.

| Gerbang | Masukan atau tindakan yang diperlukan |
|---|---|
| G09 | Pertahankan empat cohort dan bandingkan jejak tahap pada sampel lambat dari kedua build. Uji setiap perbaikan produk terhadap input yang sama, kemudian jalankan kualifikasi baru dan hitung kembali p95. |
| G12–G14 | Perangkat Windows dengan browser dan penyedia AI target, clipboard yang menyediakan kedua MIME, dialog cetak OS, keyboard dan pembaca layar. Kumpulkan clipboard publik, dua PDF dari Save/Cancel/Retry, catatan fokus, ucapan aktual dan pemulihan. |
| G15 | Nama proyek Pages yang terhubung ke `karlmarxtrading-cmyk/performa`, akses dan persetujuan push ke branch preview biasa. Catat URL HTTPS tetap, ID deployment, SHA commit, dan log build mode `preview`. |
| G16 | Identitas produksi aktif dan deployment pemulihan yang berhasil, URL, jendela tindakan dan izin rollback untuk kedua ID tersebut. Periksa hasil pemulihan. Rekam persetujuan promosi secara terpisah. |
| A07 dan A08 | Setelah 24 PASS atas identitas yang sama, tautkan putusan agregat ke ledger A07. Jalankan build Pages pada branch rehearsal, periksa log, URL dan fingerprint. Promosi mengikuti bukti tersebut dan izin target produksi. |

Formulir perangkat dan hosting tersedia di `evidence/rc13/external-forms/`. Prosedur langkah demi langkah ada di `docs/ACCEPTANCE_PERANGKAT_HOSTING.md` dan `docs/DEPLOY_CLOUDFLARE.md`. Untuk mengulang pengukuran buku privat, siapkan naskah asli di luar proyek sesuai hash pada kontrak.

Konfigurasi Pages memakai root repository, build `npm ci --include=dev && npm run build:pages`, dan output `dist`. Catat commit source, commit deployment dan commit bukti sesuai fungsinya. Konfigurasi platform mengikuti dokumentasi Cloudflare untuk [build](https://developers.cloudflare.com/pages/configuration/build-configuration/), [preview](https://developers.cloudflare.com/pages/configuration/preview-deployments/) dan [rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/).
