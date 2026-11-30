# Pengukuran antrian halaman di Chromium

Eksperimen ini mengamati waktu kerja aktual Paged.js dan waktu tunggu antara penjadwalan dan dimulainya callback. Data berasal dari Chromium 156.0.8078.108 pada Linux. Pemeriksaan kapasitas resmi menggunakan pengumpul standar dan distribusi kandidat rilis sendiri.

## Distribusi dan pengulangan

`build-identities.json` menyimpan identitas kandidat awal, hasil build awal dan distribusi diagnostik. Hash pohon diagnostik memakai nama relatif di dalam distribusi. Setiap entri menyimpan SHA-256 HTML dan JavaScript utama. Instrumen waktu dimuat hanya dalam salinan distribusi. Seluruh arm memakai implementasi Paged.js asli dan fixture publik dari `scripts/generate-stress.mjs`.

Arm pertama memakai kandidat `2636f804` dan antrian per halaman berbasis timer. Arm kedua mengganti penjadwalan per halaman dengan `scheduler.postTask`, melepaskan referensi hasil yang kedaluwarsa, dan menampilkan status pekerjaan aktif kepada pengguna. Arm ketiga memberi kesempatan kepada browser mengolah masukan setelah paling banyak empat halaman atau 32 ms waktu kelompok. Satu halaman tetap dihitung hingga selesai. Arm ini juga memuat perubahan bidang editor dan status sumber yang diuraikan pada bukti perubahan masing-masing. Angka total antarkelompok mencakup semua perubahan tersebut.

Setiap ukuran menggunakan satu tab Studio berulang kali. Satu pengulangan memasukkan naskah, menunggu pratinjau, membuka Pemeriksaan, memeriksa halaman, menyimpan PDF nyata, menyunting dokumen yang sama, membatalkan penerbitan, menutup proyek, lalu melakukan pengumpulan sampah. Profil browser mencatat jumlah dokumen dan node, status frame, pengamat ukuran dengan referensi lemah, status visibilitas, jumlah plugin, waktu CSS, dan memori proses.

Urutan ini mempertahankan keadaan tab Halaman pada proyek berikutnya. File `comparison-initial.json` menyimpan dua pengulangan pertama pada kandidat awal dan tiga pengulangan arm dengan penjadwalan satu tugas per halaman. Angka `rendererWorkMs` mengukur kerja `chunker.renderAsync`. Angka `scheduleToCallbackMs` mengukur selang antara panggilan `chunker.q.tick` dan permulaan callback. Penjumlahan memakai lintasan pertama hingga seluruh halaman fisik tercatat. Persiapan CSS ikut berada dalam waktu total mesin. Verifikasi akhir, ekspor PDF dan pemeriksaan ulang memiliki pengukuran sendiri.

## Hasil pengukuran terintegrasi

| Bagian | Ulangan | Halaman | Siap cetak (s) | Kerja halaman (s) | Tunggu callback (s) | Sasaran terlewati |
|---:|---:|---:|---:|---:|---:|---|
| 295 | 1 | 501 | 18.154 | 4.347 | 0.640 | Semua terpenuhi |
| 295 | 2 | 501 | 18.531 | 3.955 | 1.871 | Semua terpenuhi |
| 590 | 1 | 1000 | 36.429 | 9.770 | 1.867 | pratinjau sunting ulang, pembatalan, respons antarmuka |
| 590 | 2 | 1000 | 81.089 | 12.613 | 12.820 | pratinjau, pratinjau sunting ulang, siap cetak, pembatalan, respons antarmuka |
| 590 | 3 | 1000 | 78.742 | 13.025 | 13.126 | pratinjau, pratinjau sunting ulang, siap cetak, pembatalan, respons antarmuka |

Setiap dokumen melewati verifikasi sumber dan menghasilkan PDF lengkap. Batas yang terlewati tetap tercantum pada `comparison-bounded.json`. Pada kandidat awal, dari pengulangan pertama ke pengulangan kedua 1.000 halaman, total tunggu callback bertambah dari 5,677 menjadi 20,906 detik sedangkan kerja halaman berubah dari 9,413 menjadi 9,276 detik. Di kedua pengulangan tersebut, dokumen induk serta frame cetak terlihat, jumlah pengendali tetap, dan satu frame pekerjaan terpasang. Referensi lemah ke frame lama dan pengamatnya telah terlepas sebelum masukan ulang. Pada arm berkelompok, waktu tunggu menurun, tetapi waktu kerja serta jeda tahap lain turut meningkat pada dua pengulangan terakhir. Angka percobaan inilah yang dapat dibandingkan dengan uji kapasitas resmi tanpa pembungkus diagnostik.

## Pekerjaan di balik dialog penerbitan

Pada arm dengan penjadwalan berkelompok, pemeriksaan Halaman otomatis dan penerbitan eksplisit sama-sama membuka worker untuk memeriksa sumber revisi yang sama. Dalam uji terpisah dari pengukuran kapasitas, dokumen publik 30 bagian menghasilkan dua worker aktif secara bersamaan. Kedua worker benar-benar menerima sumber.

`foreground-pages.patch` menunda pemeriksaan Halaman otomatis selama dialog penerbitan menutupi panel. Setelah dialog ditutup, proyek dan pilihan panel yang aktif menentukan apakah pemeriksaan perlu dimulai lagi. Pekerjaan dari tindakan Halaman eksplisit dan hasil yang telah lolos verifikasi tetap dapat digunakan. Proyek kosong menunggu tindakan pengguna. Dalam uji native sesudah perubahan, hanya satu worker membaca sumber ketika dialog terbuka, Escape melepaskan worker dan mempertahankan sumber. Setelah dialog ditutup, 52 halaman tampil dan lolos verifikasi. Status pekerjaan eksplisit dan frame hasil yang telah selesai turut diperiksa. Lihat `modal-before.json` dan `modal-after.json`. Perubahan ini dibuat setelah percobaan berulang 501 dan 1.000 halaman.

Jalankan `node tests/local14/foreground-pages.mjs` pada build QA untuk mengulangi uji antarmuka tersebut.

## Menjalankan ulang

Jalankan dari direktori proyek dengan dependensi terkunci, Node yang didukung, Python, PyMuPDF dan executable Chromium yang didukung. Letakkan distribusi diagnostik dan keluaran besar di luar pohon proyek. Beri nama yang berbeda untuk setiap percobaan. Port 4909 dipakai server diagnostik.

```sh
recipe=evidence/rc14/performance/diagnostics/capacity-development/batch-wall
trial=$(mktemp -d)
VITE_PF_QA=1 node node_modules/vite/bin/vite.js build --outDir "$trial/dist-qa"
python "$recipe/prepare.py" "$trial/dist-qa" "$trial/instrumented"
node "$recipe/combined-observe.mjs" "$trial/instrumented" "$trial/repeated" 2,3 295,590
python tests/e2e/capacity-physical.py "$trial/repeated" "$trial/repeated/diagnostic.json" > "$trial/physical.json"
python "$recipe/comparison.py" "$trial/comparison.json" repeated="$trial/repeated"
```

Salinan awal terdapat dalam arsip kualifikasi terpisah untuk kandidat `2636f804`. Untuk membangun ulang arm dengan satu tugas per halaman dari kandidat tersebut, terapkan berkas di `patches/` dalam urutan `active-layout.patch`, `lifecycle-scheduler.patch`, lalu `source-admission.patch`. Untuk arm dengan kelompok halaman terikat, mulai dari kandidat awal dan terapkan `active-layout.patch`, `bounded-page-work.patch`, `checks-progress.patch`, dan `source-admission.patch`. Tampilan editor memakai deklarasi dalam `H-style.patch`. Dalam uji diagnostik deklarasi yang sama diterapkan pada CSS yang sudah dibangun agar JavaScript aplikasi tetap identik. Setiap patch memakai path relatif proyek dan dapat diterapkan dengan `patch -p1` pada salinan kosong dari kandidat awal.

Untuk dua variasi awal gunakan distribusi masukan yang sesuai, lalu panggil `node "$recipe/collect.mjs" "$trial/instrumented" "$trial/original" 2` atau tiga pengulangan untuk variasi satu tugas baru per halaman. Kepadatan 295 bagian menghasilkan 501 halaman, sedangkan 590 bagian menghasilkan 1.000 halaman dalam percobaan ini. Cek jumlah aktual, isi paragraf secara berurutan, setiap nilai tabel bertanda, penanda teks, dan font tertanam dengan pemeriksa fisik di atas. Pemeriksaan menyuntik empat perubahan pembanding untuk menunjukkan bahwa isi yang salah terdeteksi.

Dua upaya penyiapan lokal dihentikan sebelum menghasilkan baris eksperimen. Server awal memakai ekstensi modul yang tidak dikenali oleh konfigurasi MIME lokal. Build percobaan lain tidak mengaktifkan API QA. Prosedur di atas menggunakan modul pembungkus JavaScript dan flag QA yang benar.
