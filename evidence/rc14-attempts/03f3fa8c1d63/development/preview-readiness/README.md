# Pembacaan pratinjau trigonometri pada Chromium

Kandidat ketiga mencatat kesalahan perbandingan matematika pada sampel Chromium pertama, tanpa mencatat waktu parsial atau menyimpan DOM, berkas unduhan, dan PDF dari percobaan yang gagal. Penguji memakai pesan kesalahan yang sama untuk layar dan HTML mandiri. Pemeriksaan halaman cetak menghasilkan pesan tersendiri. Sampel gagal berakhir 1,237 detik setelah dimulai.

Pembacaan mandiri atas HTML rujukan menghasilkan hash lengkap yang sama dengan sampel yang lolos. Rekonstruksi memakai 230 rumus lengkap beserta TeX dan MathML utuh dari rumus ke-231. Pada cabang visual rumus terakhir, ambil 275 dari 394 elemen pertama sesuai urutan parsing DOM. Prefiks itu mengakhiri pembacaan pada elemen `span.mspace`. Hasil SHA-256 cocok tepat dengan sampel yang gagal. Pengamatan ini menjelaskan bagaimana pembungkus rumus berjumlah 231 saat browser masih mengurai dokumen. DOM sampel asli setelah peristiwa load tidak tersedia.

Dua sampel selanjutnya juga cocok persis dengan prefiks cabang visual yang sama. Pemanasan −701 memuat 264 dari 394 elemen dan putaran terukur 30 memuat 268 dari 394. Rincian hash serta langkah parsing ada di `matched.json`.

Untuk mereproduksi hasil dengan Python dan lxml, jalankan dari salinan proyek yang memuat catatan Chromium asli.

```sh
python /path/ke/historical/reconstruct.py "examples/reference-rc6/RUMUS TRIGONOMETRI 1.html" evidence/rc14/performance/recovery-cohort-1.json
```

Program mengubah cabang KaTeX pada HTML rujukan menjadi urutan nama elemen, atribut, dan teks yang digunakan pembanding resmi. Ia memeriksa hash seluruh rujukan sebelum mencari prefiks cabang visual terakhir. Tidak ada browser atau pelaksanaan ulang sampel dalam langkah ini.
