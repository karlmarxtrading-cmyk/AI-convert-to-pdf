# Cakupan perangkat RC14

| Target | Bukti yang diperlukan atau dapat dibaca |
|---|---|
| Chromium Linux | Produksi, keyboard dan iframe, cache setelah restart, pengukuran kinerja, hasil ekspor fisik dan pemulihan proyek. Lihat laporan untuk hitungan aktual. |
| Firefox Linux | Uji lintas mesin dan pembacaan ulang PDF. Versi browser dan hasil per dokumen dicatat. Pada Firefox ESR 153.7 Linux, RC13 menemukan perbedaan Unicode pada sebagian teks PDF; RC14 mempertahankan petunjuk sebelum cetak. |
| WebKit | Skenario lintas mesin memerlukan host yang dapat menjalankan driver, display dan browser. Putusan mengikuti eksekusi yang dicatat di laporan kandidat ini. |
| Windows, clipboard dan dialog sistem | Bukti provider, keyboard, ucapan pembaca layar dan berkas dari Save/Cancel/Retry tetap menjadi G12–G14. |
| macOS | Pemetaan Cmd/Option disertakan dalam kontrak interaksi. Pengukuran event pada Linux dan hasil yang benar-benar dijalankan di macOS dilaporkan terpisah. |
| Cloudflare Pages | G15 memakai preview biasa. G16 memerlukan bukti tindakan rollback yang diotorisasi dan persetujuan promosi tersendiri. |

[Laporan RC14](RELEASE_REPORT.md) · [Matriks lokal](../evidence/local14/release.json) · [Prosedur target perangkat](ACCEPTANCE_PERANGKAT_HOSTING.md).
