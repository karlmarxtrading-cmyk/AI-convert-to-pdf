# Resource lokal untuk diagram dan gambar

Profil PF-LOCAL mempertahankan URL referensi di sumber. Untuk diagram atau gambar yang membutuhkannya, pasangkan salinan berkas yang Anda pilih pada panel Aset. Izin eksternal lama di proyek, revisi, atau `.pfproj` tidak membuka koneksi jaringan. File pengirim dan rekaman IndexedDB lama diverifikasi sebelum migrasi.

Gambar raster lokal diperiksa dari byte, signature, dimensi, ukuran dan jumlah piksel sebelum dekode. Per gambar berlaku 10 MiB, 16.384 piksel per sisi dan 40 MP; sumber daya bersama tunduk pada anggaran proyek. Pemeriksaan dan pembatalan berlaku juga pada subproses diagram. Tautan dokumen tetap bisa dipilih untuk navigasi sadar.

Ulangi pengujian dari root pada build produksi dengan `node tests/e2e/rc11-network-consent.mjs`. [Hasil per jalur](../evidence/local14/resources/results.json).
