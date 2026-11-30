Bukti percobaan pertama RC13. Gunakan identitas pada setiap receipt untuk membedakan status awal dengan kandidat final.
Firefox ESR 153.7.0 memakai backend PDF Cairo. Pada ketujuh PDF hasilnya, sebagian karakter yang tampak benar terpetakan salah saat diekstrak. Kedua pemeriksaan Chromium dan Firefox terhadap HTML dan layout berhasil.
Pada percobaan memori pertama, keenam pembuatan layout mempunyai dua penghalang PDF_PRIVATE_GLYPH dari fixture negatif. Pertumbuhan heap 1,4 MiB dan jumlah iframe tetap tiga. Hasil positif untuk keamanan memori belum dapat diberikan untuk putaran tersebut.
Percobaan WebKitGTK resmi membuka WebDriver, tetapi Xvfb gagal membuat listener tampilan. exit 1; Chromium dan Firefox lulus. Lihat catatan runtime dan log browsers.
