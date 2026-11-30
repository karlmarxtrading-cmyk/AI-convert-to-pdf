# Kontrak interaksi PF-LOCAL-IG-1.0

Berlaku pada studio PaperForma Local, termasuk beranda, shell ruang kerja, pratinjau baca-saja, penampil halaman dan frame cetak yang dapat dijangkau dari origin aplikasi. RC14 mengubah kebijakan seleksi pratinjau RC13. Gunakan editor untuk menyeleksi materi dan menu Lainnya untuk melihat atau mengunduh masukan asli. Pembaca layar, tautan dokumen, gulir, ukuran tampilan, urutan fokus dan aksi formulir tetap tersedia.

| ID | Perilaku saat halaman menerima event yang dapat dibatalkan |
| --- | --- |
| IG-01 | F12 dicegah, termasuk saat fokus berada di editor. |
| IG-02 | Ctrl+Shift+I dan Cmd+Option+I pada macOS dicegah. |
| IG-03 | Ctrl+Shift+J dan Cmd+Option+J pada macOS dicegah. |
| IG-04 | Ctrl+Shift+C dan Cmd+Option+C pada macOS dicegah. Ctrl+C di editor dan tombol salin kode pada publikasi yang mengaktifkannya tetap berfungsi. |
| IG-05 | Ctrl+U, Cmd+U dan Cmd+Option+U pada macOS dicegah. |
| IG-06 | Ctrl+S dan Cmd+S pada macOS dicegah. Petunjuk singkat mengarahkan ke Lainnya → simpan paket proyek. Penyimpanan lokal dan unduhan tetap melalui masing-masing kontrol. |
| IG-07 | Menu konteks dicegah di shell dan pratinjau. Bidang masukan, formulir dan teks pemulihan tetap menerima menu konteks asli. |
| IG-08 | Drag teks, gambar atau pranala dari permukaan baca-saja dicegah. Pengguna masih dapat menyeret teks editor, menggerakkan slider, memakai gulir dan melepas berkas perangkat pada lapisan impor. Drop di luar lapisan dicegah agar tab tetap pada proyek saat ini. |
| IG-09 | Seleksi pointer dibatasi di shell/pratinjau. Editor, pencarian, bidang teks, contenteditable, teks masukan asli, perbandingan, pesan pemulihan serta nilai yang ditandai dapat disalin tetap dapat dipilih. |
| IG-10 | Ctrl+P dan Cmd+P pada macOS mengarahkan pengguna ke Periksa dan ekspor. Mencetak shell menampilkan petunjuk. Aksi Cetak dan Cetak buku memakai dokumen terverifikasi pada frame khususnya. |
| IG-11 | Ctrl+A dan Cmd+A pada macOS dicegah di shell dan pratinjau. Bidang teks menangani seleksinya sendiri. Di tampilan teks pemulihan yang terfokus, hanya isi tampilan itu yang dipilih. |

Pemasangan menggunakan listener pada dokumen shell dan dokumen frame milik studio yang dapat diakses. Perubahan srcdoc memasang kembali listener pada dokumen baru. Frame yang dilepas juga melepas listener. Kebijakan berjalan selama halaman aktif, termasuk sesi yang dipulihkan lewat cache navigasi. Shortcuts selama composition atau AltGraph diteruskan. Pengulangan tombol tetap hanya menampilkan petunjuk seperlunya.

Pencetakan lewat menu browser dapat membuka dialog sistem. Gunakan Periksa dan ekspor untuk mencetak isi dokumen. Status dialog kembali hanya menjelaskan bahwa kontrol kembali dari browser. Untuk memastikan hasil tersimpan, buka PDF hasil unduhan dan periksa isinya. HTML terverifikasi dan PDF akhir masing-masing memiliki identitas bytes sendiri.

Halaman hanya dapat mengendalikan event yang dikirim browser. Menu browser, sistem operasi, DevTools yang telah terbuka serta akses langsung ke berkas statis berada di luar kendalinya. Script dokumen pengguna tetap dibatasi sandbox. Frame dengan origin opak atau origin lain tidak dipasangi pengendali. HTML, PDF, paket publikasi dan proyek yang diunduh mempertahankan kebijakan dokumen masing-masing.

Bukti di `evidence/local14/interaction/results.json` memisahkan event renderer yang diterima, event yang tidak dapat dibatalkan, kesalahan, dan platform yang belum diukur. Pengujian modifier macOS yang dijalankan pada Linux ditandai sebagai emulasi. Perangkat macOS/Windows dan teknologi bantu memerlukan pengukuran tersendiri.
