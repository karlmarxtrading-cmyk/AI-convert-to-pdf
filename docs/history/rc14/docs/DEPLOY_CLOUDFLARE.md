# Distribusi PaperForma melalui Cloudflare Pages

Sumber yang dituju adalah repository `karlmarxtrading-cmyk/performa`. Pengujian lokal dan instalasi luring dapat dilakukan tanpa push. Lihat [putusan kandidat](RELEASE_REPORT.md) sebelum melakukan perubahan di hosting.

| Pengaturan Pages | Nilai |
|---|---|
| Root | Root proyek yang memuat `package.json` |
| Perintah build | `npm ci --include=dev && npm run build:pages` |
| Direktori publik | `dist` |
| Node / npm | 24.22.3 / 11.6 hingga 11.x |
| Branch produksi | `main` bila tetap dipilih pada proyek Pages |
| Branch rehearsal | Nilai eksplisit `PAPERFORMA_REHEARSAL_BRANCH`; gunakan nama berbeda dari preview biasa dan produksi |

## Preview biasa untuk G15

Gunakan checkout baru dari branch produksi saat ini. Buat branch preview khusus. Salin source, lockfile, tes, dokumen dan bukti yang telah ditinjau dari ZIP. Tinjau setiap perubahan terhadap upstream, termasuk penghapusan yang memang diperlukan; pertahankan konfigurasi proyek yang masih digunakan. Pastikan sidik `node scripts/fingerprint.mjs` cocok dengan kandidat, lalu simpan commit. Push hanya setelah pemilik mengotorisasi repository dan branch tujuan. Preview biasa mencetak catatan `PAPERFORMA_PAGES_BUILD` dengan mode `preview`.

Simpan ID deployment yang sebenarnya, URL permanen, versi, branch, commit, log build dan bukti pembacaan aset HTTPS. Jalankan `npm run verify:http -- <URL-preview> dist` dan `npm run verify:deployment -- <URL-preview>` saat akses tersebut tersedia. Langkah dan berkas koleksi G15 terdapat di [prosedur perangkat dan hosting](ACCEPTANCE_PERANGKAT_HOSTING.md). Dokumen proyek tetap di perangkat ketika bekerja di origin preview.

## Rollback G16 dan bukti promosi

Catat proyek, deployment produksi yang sedang aktif, deployment produksi sukses yang dituju, dampak, operator berwenang dan jendela rollback. Setelah otorisasi, jalankan rollback pada dashboard Pages. Catat event, commit, URL, respons, identitas build serta hasil membuka dan mengekspor dokumen sintetis pada versi yang dipulihkan. Persetujuan mempromosikan kandidat dicatat secara terpisah. Jangan memakai produksi baru untuk menciptakan target rollback yang belum tersedia.

## Rehearsal dan promosi

Setelah 24 gerbang lulus untuk putaran yang sama, ledger merekam A07. Runner rehearsal menjalankan verifier lengkap dan menolak jika LOC/IG wajib belum lulus. Ambil bukti deployment preview-rehearsal yang sukses dari provider. Di `evidence/local14/rehearsal/`, simpan log utuh sebagai `pages-build.log` dan metadata publik `pages-deployment.json` dengan `url`, `deploymentId`, `commit`, `branch`, `environment: "preview"`, `buildStatus: "success"`, serta `logSha256` untuk byte log yang disertakan. URL, fingerprint, branch dan putaran harus cocok. Jangan sertakan token atau data sesi.

Jalankan `npm run verify:release`. Build produksi memeriksa laporan 24 gerbang, LOC/IG dan bukti rehearsal sebelumnya. Gunakan otorisasi produksi dan verifikasi domain aktif setelah promosi. Tab lama dapat masih memakai instalasi luring sebelumnya. Pengguna menyimpan proyek, menutup semua tab setelah cetak selesai dan membuka kembali untuk memakai versi baru. Cadangkan proyek dengan `.pfproj` sebelum berpindah origin atau membersihkan storage.

[Dokumentasi build Pages](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Preview](https://developers.cloudflare.com/pages/configuration/preview-deployments/) · [Rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/).
