# Laporan kualifikasi PaperForma Lokal 3.0.0-rc.15

## Keputusan rilis

KANDIDAT HOLD / NO_GO. Kedua verifier telah dijalankan untuk identitas kandidat di bawah.

### Status gerbang

| Cakupan | Hasil |
| --- | --- |
| G01–G16 dan U01–U08 | 5 BLOCKED · 19 PASS |
| LOC wajib | 2 BLOCKED · 8 PASS |
| LOC-10 dan LOC-11 | 2 NOT_APPLICABLE |
| Proteksi IG-01–IG-11 | 11 PASS |
| Promosi A07 dan A08 | 1 BLOCKED · 1 NOT_RUN |

### Identitas yang diuji

```text
SHA-256 source
89e198c8a028ba4fee7be8e368df7dce0d097d59ae00fa59494ebca54a8767f6
```

```text
SHA-256 dist produksi
ebad79c87a991cd1bb28e0f95cd69a75a8a7577c82656e489580d594f730e594
```

```text
SHA-256 dist QA
deddf51e06534024f58456e7b4efc07471a7bd6e04df95cc9fbd0f6facfe9dd2
```

```text
Run ID
d3714e2d-2ec0-4892-aa95-63ec203b0d08
```

Paket berisi aplikasi statis, source, lockfile, tes dan bukti. Direktori web yang dipasang ialah dist/. Editor, analisis, rumus, diagram, komposisi buku, penyimpanan proyek dan PDF diproses pada perangkat pengguna. Tidak ada publikasi atau rollback hosting dalam putaran lokal ini.

[evidence/local15/release.json](../evidence/local15/release.json) · [evidence/rc15/acceptance/all-gates.json](../evidence/rc15/acceptance/all-gates.json) · [evidence/local15/MATRIKS_KUALIFIKASI.csv](../evidence/local15/MATRIKS_KUALIFIKASI.csv)

## Dua prioritas P1

### R14-REL-01 · perhitungan dari pengukuran mentah

Audit sebelum perbaikan mengubah satu boolean ringkasan, mempertahankan hash support dan hasil legacy yang sama. Baris LOC-07 berubah dari FAIL menjadi PASS sementara keputusan agregat tetap NO_GO. RC15 menghitung setiap ambang dari data mentah dan mencocokkan run, source, dist, jumlah serta keunikan repetisi, kelengkapan angka dan berkas fisik. Ringkasan yang bertentangan ditolak.

Regresi terarah sebelum pembekuan mencatat 35 dari 35 pemeriksaan lulus. Saat dihitung secara numerik, RC14 asli tetap menghasilkan 15/15 formal dan 27/30 extended. Jeda preview yang gagal adalah 1.097, 1.044 dan 1.047 ms.

### PERF14-01 · lima pengulangan fixture 1.000 halaman

| Rep | Hal. | Preview | Jeda preview | Jeda layout | Jeda edit | Siap cetak |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1000 | 4.338 | 447 | 406 | 338 | 31.203 |
| 2 | 1000 | 4.208 | 508 | 771 | 338 | 41.068 |
| 3 | 1000 | 4.473 | 632 | 767 | 334 | 41.167 |
| 4 | 1000 | 3.941 | 312 | 733 | 674 | 40.193 |
| 5 | 1000 | 4.544 | 793 | 875 | 545 | 41.782 |

Seluruh waktu dalam ms. Batas jeda berlaku pada setiap repetisi. Status khusus jeda preview 590 bagian adalah PASS.

### Atribusi biaya editor

Fixture publik 2.852.736 byte memuat 590 bagian. Jejak Chromium diambil terpisah dari pengukuran penerimaan. Pemeriksaan editor membandingkan pekerjaan style/layout ketika naskah dipasang, jalur Worker dan pemasangan pratinjau. Chromium membuat puluhan ribu simpul internal pada textarea lama. Untuk naskah dengan sedikitnya 100.000 karakter dan 4.096 ganti baris, jalur yang dioptimalkan menyimpan seluruh teks dalam kelompok 64 baris. Bagian di luar layar dapat ditunda layout-nya. Teks pendek tetap memakai textarea.

| Saat pengukuran | RC14 trace | RC15 trace | RC14 tanpa trace | RC15 tanpa trace |
| --- | --- | --- | --- | --- |
| Proyek baru | 1337 | 482 | 820 | 420 |
| Setelah penyuntingan | 1310 | 618 | 556 | 364 |
| Setelah PDF 1.000 hal. | 942 | 686 | 617 | 353 |

Jeda maksimum dalam ms pada diagnosis. Hasil untuk promosi dihitung dari run resmi.

[evidence/local15/verifier-controls/results.json](../evidence/local15/verifier-controls/results.json) · [evidence/local15/editor-diagnosis/](../evidence/local15/editor-diagnosis/) · [evidence/rc15/performance/capacity-extended.json](../evidence/rc15/performance/capacity-extended.json)

## Kapasitas, cetak dan pembanding RC6

| Suite | Bagian | Halaman | Lulus | Jeda preview maks. (ms) | Siap cetak maks. (ms) |
| --- | --- | --- | --- | --- | --- |
| Formal | 6 | 12 | 5/5 | 172 | 1490 |
| Formal | 30 | 52 | 5/5 | 51 | 3621 |
| Formal | 118 | 201 | 5/5 | 286 | 16899 |
| Extended | 6 | 12 | 5/5 | 188 | 1378 |
| Extended | 30 | 52 | 5/5 | 47 | 3628 |
| Extended | 59 | 101 | 5/5 | 92 | 6218 |
| Extended | 118 | 201 | 5/5 | 299 | 17284 |
| Extended | 295 | 501 | 5/5 | 434 | 16888 |
| Extended | 590 | 1000 | 5/5 | 793 | 41782 |

Pratinjau dan edit ulang ≤10.000 ms, siap cetak ≤60.000 ms, jeda preview/layout/reedit ≤1.000 ms. Progress pertama sejak layout ≤2.000 ms, gap progress ≤5.000 ms, cancel ke idle ≤2.000 ms. Drift heap setelah menutup proyek ≤8 MiB. Nilai heap adalah sampel target terukur, bukan puncak memori sistem. Siap cetak dan waktu menyimpan PDF diukur terpisah.

| Cohort G09 | Rasio median tertinggi | Rasio p95 tertinggi | Putusan |
| --- | --- | --- | --- |
| node-1.json | 0,831 | 0,811 | PASS |
| node-2.json | 0,893 | 0,927 | PASS |
| recovery-cohort-1.json | 1,015 | 1,048 | PASS |
| recovery-cohort-2.json | 1,010 | 1,061 | PASS |

G09 membandingkan setiap cohort terpisah dengan RC6 autentik. Batas rasio median 1,05 dan p95 1,10 berlaku per metrik. Artefak publik untuk pembacaan ulang terdapat di examples/rc15/capacity/.

Pembacaan ulang byte PDF mencakup 15 file formal dan 30 file extended. Jumlah perbedaan yang tercatat adalah 0.

[evidence/rc15/performance/capacity-replay.json](../evidence/rc15/performance/capacity-replay.json) · [evidence/rc15/local-print-capacity/LOC-07.json](../evidence/rc15/local-print-capacity/LOC-07.json) · [evidence/rc15/performance/cohort-recount.json](../evidence/rc15/performance/cohort-recount.json) · [examples/rc15/capacity/](../examples/rc15/capacity/)

## Instalasi luring dan pemulihan

Pemasangan dan alur utama — PASS. 27 dari 27 pemeriksaan bernilai benar.

Worker anak pada pemrosesan besar — PASS. 21 dari 21 pemeriksaan bernilai benar.

Origin B masih aktif ketika cache A rusak — PASS. 7 dari 7 pemeriksaan bernilai benar.

Worker utama gagal, fixture kualifikasi — PASS. 10 dari 10 pemeriksaan bernilai benar.

Worker utama gagal, diagnosis 590 bagian — FAIL. 2 dari 2 pemeriksaan bernilai benar.

Pada fixture 28 bagian, fallback menghasilkan 48 halaman fisik. Jeda maksimum preview 814.9 ms. Cancel ke idle 74.8 ms. Oracle memeriksa 168 paragraf dan 224 baris tabel.

Diagnosis 590 bagian menghasilkan FAIL. Rincian fase yang selesai berada dalam receipt.

Pada uji pertama 590 bagian, skrip tes mengirim penggantian ke elemen editor lama yang sudah terlepas. Aplikasi mempertahankan sumber semula dan batas tunggu tercapai. Percobaan awal serta log jaringan disimpan.

Uji pendamping pada dist produksi identik mengganti teks melalui event native di editor aktif. Jeda preview maksimum 5595.0 ms, cancel ke idle 42.0 ms. Pemeriksa awal mencapai batas buffer saat membaca teks PDF. Bukti pembacaan ulang file yang sama dilaporkan terpisah.

Pembacaan ulang file PDF fallback yang sudah tersimpan menghasilkan PASS. Oracle menemukan 1.000 halaman, 3.540 paragraf, 4.720 baris tabel bertanda dan 9.440 penanda berurutan.

Profil baru yang pertama kali membuka alamat tanpa jaringan dan belum mempunyai aset harus gagal memuat aplikasi. Masuk kembali dengan profil yang sudah memasang dan memverifikasi seluruh aset adalah pengujian luring yang terpisah. Pemulihan mencakup proyek yang disimpan pada origin yang sama.

Uji fallback membedakan Worker utama, Worker anak, serta hasil pada 28 dan 590 bagian. Baca angka mentah sebelum menyimpulkan kinerja mode fallback. Bukti render normal berkapasitas 1.000 halaman tidak dengan sendirinya menetapkan SLA fallback.

[evidence/local15/offline/results.json](../evidence/local15/offline/results.json) · [evidence/local15/offline-large/results.json](../evidence/local15/offline-large/results.json) · [evidence/local15/mixed-recovery/results.json](../evidence/local15/mixed-recovery/results.json) · [evidence/local15/primary-fallback/results.json](../evidence/local15/primary-fallback/results.json) · [evidence/local15/primary-fallback-590/](../evidence/local15/primary-fallback-590/) · [evidence/local15/primary-fallback-590-native-edit/](../evidence/local15/primary-fallback-590-native-edit/)

## Naskah, browser dan interaksi

| Kasus buku | Halaman | Blok sumber | Blok teks diperiksa |
| --- | --- | --- | --- |
| headings-on | 621 | 438 | 438 |
| long-table-off | 590 | 2 | 2 |
| original-default | 1.284 | 31.073 | 30.039 |
| paragraphs-off | 628 | 1.092 | 1.092 |
| paragraphs-on | 628 | 1.092 | 1.092 |
| single-paragraph-off | 600 | 3 | 3 |

PDF dibuka kembali untuk pemeriksaan fisik. Naskah asli dan keluaran privat disimpan di luar arsip publik. Receipt privat mempertahankan hash sumber, hasil dan statistik perbandingan. Reproduksi publik menggunakan fixture serta PDF yang disertakan.

Di luar matriks kapasitas, suite cetak berisi 29 kasus termasuk penolakan yang disengaja. Pengulas membangkitkan sampel 56 halaman dari 26 PDF matriks dan 5 PDF buku publik. PDF privat diperiksa melalui jalur terbatas.

Uji alur antarmuka QA menghasilkan 33 PASS dari 33 kasus. Bukti produksi dan QA menyimpan hash distribusi masing-masing.

Dua uji penyimpanan tambahan berhenti pada reload yang memerlukan persetujuan untuk meninggalkan dokumen. Pengamat dialog yang terpisah merekam konfirmasi beforeunload. Setelah konfirmasi, kelima skenario asli selesai. Receipt yang gagal tetap tersimpan.

### IG-01 sampai IG-11

Matriks interaksi Chromium dan Firefox mencatat 126 IMPLEMENTED_AND_VERIFIED, 2 BROWSER_RESERVED_OR_NOT_CANCELABLE. Event yang diterima dan dapat dibatalkan halaman, pengecualian yang disengaja dan tindakan yang dikuasai browser/OS dicatat terpisah. Editor, seleksi, aksesibilitas dan cetak resmi mengikuti konteks area.

Masukan native dokumen besar — PASS. Bukti platform mencatat versi browser dan cara event dihasilkan. Keyboard dan PDF Linux tidak menutup syarat clipboard provider, pembaca layar atau dialog cetak Windows. Pengujian WebKitGTK bergantung pada sesi tampilan sistem. Kesalahan peluncuran di host ini membatasi bukti untuk Safari.

Pengujian input native fixture 590 bagian mencatat 14 PASS.

[evidence/rc15/local-print-capacity/book-summary.json](../evidence/rc15/local-print-capacity/book-summary.json) · [evidence/local15/interaction/results.json](../evidence/local15/interaction/results.json) · [evidence/local15/native-large/results.json](../evidence/local15/native-large/results.json) · [docs/COMPATIBILITY_RC15.md](COMPATIBILITY_RC15.md)

## Gerbang terbuka dan kelanjutan

| Gerbang | Status | Yang diperlukan |
| --- | --- | --- |
| G12 | BLOCKED | Windows dan aplikasi provider sasaran. Rekam clipboard native, provenance dan kedua MIME. |
| G13 | BLOCKED | Windows dan dialog cetak OS. Simpan A, batalkan, ulangi, simpan B. Cocokkan isi dan hash kedua PDF. |
| G14 | BLOCKED | Windows, keyboard dan pembaca layar. Uji fokus, pengumuman, pemulihan dan roundtrip proyek. |
| G15 | BLOCKED | Preview Cloudflare Pages aktual. Tetapkan repo, commit, proyek, izin preview, URL HTTPS dan log build. |
| G16 | BLOCKED | Dua deployment produksi dan persetujuan pemilik. Tetapkan jendela, target rollback dan persetujuan promosi. Verifikasi hasil aktual. |
| A07 | BLOCKED | Seluruh 24 gerbang legacy. Tuntaskan setiap gerbang wajib sebelum promosi. |
| A08 | NOT_RUN | Rehearsal aktual. Uji rehearsal setelah memenuhi urutan prasyarat kontrak. |

LOC-10 dan LOC-11 mengikuti pengecualian kontrak komersial. Baca matriks 49 baris untuk status LOC-08, LOC-09 dan seluruh kriteria lain. Audit dependensi pada 30 November 2026 pukul 05.15 UTC mencatat 0 advisori pada inventaris 439 lokasi yang cocok dengan lockfile kandidat.

Pemeriksaan berkas pengiriman dicatat sesudah ZIP ditutup. Lampiran terpisah memuat hash ZIP final, pemeriksaan daftar isi, rebuild dari lockfile, kecocokan dist dan hasil kedua verifier dari ekstraksi bersih. Hash arsip tahap kualifikasi tersimpan pada checkpoint.

[evidence/local15/REGISTER_TEMUAN_RC15.csv](../evidence/local15/REGISTER_TEMUAN_RC15.csv) · [evidence/local15/STATUS_PEKERJAAN.json](../evidence/local15/STATUS_PEKERJAAN.json) · [evidence/local15/LANJUTKAN_DARI_SINI.txt](../evidence/local15/LANJUTKAN_DARI_SINI.txt) · [docs/TESTING.md](TESTING.md) · [docs/DEPLOY_CLOUDFLARE.md](DEPLOY_CLOUDFLARE.md)
