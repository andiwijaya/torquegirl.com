# TorqueGirl · Checklist implementasi dan rilis

**Progres 0/60 · 0% · BELUM DIMULAI**
**Berikutnya R01** · Belum ada kandidat atau deploy dari program ini.

| Informasi eksekusi | Nilai terkini |
|---|---|
| ID eksekusi, lokasi bukti, waktu pembaruan WIB | — |
| Cabang kerja, SHA awal, basis main terbaru | — |
| Versi produksi sehat sebelum rilis | — |
| Sedang dikerjakan | — |
| Tertahan, alasan dan tindakan pemulihan | — |
| Kandidat yang diuji, status izin rilis teknis | — · BELUM LULUS |
| SHA produksi, URL workflow, versi Worker, hasil verifikasi | — |
| Laporan akhir | — |

| Tahap | Syarat mulai | Selesai | Status |
|---|---|---:|---|
| R · Persiapan | Mulai | 0/5 | SIAP |
| A · Akurasi analisis dan bukti | R | 0/6 | MENUNGGU |
| D · Perlindungan pekerjaan | R, A | 0/6 | MENUNGGU |
| M · Impor mobile | D | 0/5 | MENUNGGU |
| N · Notebook | A, M | 0/5 | MENUNGGU |
| E · Explorer | R | 0/6 | MENUNGGU |
| H · Beranda dan Tools | R | 0/7 | MENUNGGU |
| C · Artikel, URL dan SEO | H | 0/4 | MENUNGGU |
| Q · Kandidat lokal | Semua R sampai C | 0/7 | MENUNGGU |
| L · Integrasi dan deploy | Semua R sampai Q | 0/4 | MENUNGGU |
| V · Produksi dan serah terima | L | 0/5 | MENUNGGU |

## Cara memperbarui progres

1. Baca `docs/productivity/PLAN.md` dan `docs/productivity/GOAL.md`. Gunakan hanya **`outputs/productivity/CHECKLIST.md`** untuk mencatat progres. Versi di `docs/productivity/` adalah templat. Bila salinan aktif belum ada, salin sekali. Jangan menimpa catatan berjalan. Jika berpindah checkout, gunakan catatan di lokasi awal.
2. Tentukan satu ID eksekusi. Gunakan direktori `outputs/productivity/runs/<id-eksekusi>/` untuk log, hasil uji, pengukuran dan screenshot. Pisahkan bukti awal, lokal dan produksi serta percobaan gagal. Tidak perlu menduplikasi berkas yang membuktikan beberapa butir.
3. Saat mulai, isi item aktif dan status tahap. Gunakan SIAP, MENUNGGU, BERJALAN, TERHAMBAT, LULUS atau DIBUKA KEMBALI. Hanya butir dengan hasil terverifikasi dan bukti yang dicentang `[x]`. Catat bukti setiap ID pada riwayat di bawah. Bila satu baris merangkum beberapa ID, petakan hasil masing-masing secara jelas.
4. Setelah tiap item, perbarui pembilang tahap, progres total, persentase, waktu WIB dan ID berikutnya. Persentase = jumlah centang sah ÷ 60 × 100. Ukuran ini menunjukkan butir terverifikasi. Durasi tiap butir berbeda. Simpan progres sebelum berpindah tahap, mengintegrasikan, atau mengakhiri sesi.
5. Saat melanjutkan, cocokkan SHA dan perubahan lokal dengan bukti, periksa run yang sudah terpicu sebelum melakukan push apa pun. Jika bukti gugur, buka kembali kotak dan tahap yang terpengaruh, turunkan hitungan dan tambahkan alasan pada riwayat. Kerjakan jalur independen yang siap selama pemulihan.
6. **51/60** diperlukan sebelum integrasi ke main, dengan seluruh R–Q sah. **55/60** berarti rilis teridentifikasi dan masih harus diperiksa. **60/60** memerlukan bukti produksi lengkap dan laporan akhir. Kegagalan, skip wajib, rollback dan hasil tidak pasti tetap terbuka.

## R · Persiapan

- [ ] **R01** Inventarisasi instruksi repo, perubahan pengguna, cabang, remote, SHA awal, versi runtime, workflow dan jalur integrasi yang berlaku.
- [ ] **R02** Catat rilis sehat sebelumnya, bukti domain, target Worker, cara pemulihan dan akses yang tersedia tanpa menyalin kredensial.
- [ ] **R03** Siapkan cabang kerja terisolasi, lokasi progres, arsip bukti, profil browser uji dan tiga CSV sintetis V2/V3.
- [ ] **R04** Rekam kondisi awal Home pada lima ukuran, Tools dan Explorer pada dua ukuran, posisi hasil impor serta akses notebook. Simpan gambar dan pengukuran.
- [ ] **R05** Reproduksi masalah grafik, LTFT, penggantian sesi dan kurva. Catat tes awal yang gagal, atau bukti jika revisi terbaru sudah menyelesaikannya.

## A · Kesesuaian waktu dan bukti

- [ ] **A01** Inspeksi fase sesudah penanda jeda mengarahkan layar dan fokus ke grafik, menghentikan playback dan menampilkan kursor beserta seluruh fase.
- [ ] **A02** Ulangi setelah zoom, pan dan reset. Fase idle 31,4–59,9 detik menunjukkan 286 sampel dan rata-rata sekitar 850,021 RPM. Statistik layar memiliki cakupan jelas.
- [ ] **A03** Bedakan bukti fase dan rentang waktu sebelum dan setelah tangkapan. Tangkapan timeline tidak mengambil statistik fase. Bukti historis tidak berubah diam-diam.
- [ ] **A04** Bandingkan dua CSV V3 pada cruise 35–55 detik. Verifikasi GOOD MATCH, 41 sampel per run, 10,8% → 4,3% dan satuan selisih −6,5 poin persentase.
- [ ] **A05** Dari Comparison signal, tampilkan sinyal aktif dan pilihan untuk menyertakan LTFT ke bukti tanpa kembali ke Build your view. Periksa draf dan catatan yang dibuka ulang, termasuk batas sinyal.
- [ ] **A06** Ganti B ke idle 10–20,5 detik. Hasil lama dibedakan dari hasil aktif, CONDITIONS DIFFER muncul dan perubahan langsung tidak ditawarkan. Jalankan regresi terkait.

## D · Perlindungan pekerjaan

- [ ] **D01** Saat A/B aktif, Explore demo dan pemilihan file pengganti menjelaskan dampak serta menyediakan pilihan batal. Pembukaan pertama tetap langsung.
- [ ] **D02** Pembatalan dan kegagalan parsing atau validasi A menjaga sesi lama, pemetaan, zoom, sinyal, perbandingan, dan draf. Penggantian A yang diterima membuang hubungan B yang tidak valid.
- [ ] **D03** Batal atau gagal mengganti B mempertahankan A dan B lama. Penggantian B yang berhasil menjaga A dan memerlukan perbandingan ulang.
- [ ] **D04** Uji pembatalan ketika sibuk, respons worker terlambat dan pergantian cepat. Hanya hasil terbaru yang sah tampil. Worker dan URL objek yang tidak diperlukan dilepas.
- [ ] **D05** Bedakan reset pemetaan aktif, hapus satu template dan reset seluruh template. Uji konfirmasi dan pembatalan dengan data sintetis.
- [ ] **D06** Uji fokus, Escape, pergantian log, kegagalan penyimpanan dan perlindungan draf. Catat hasil regresi impor, pemetaan dan worker.

## M · Impor dan hasil di ponsel

- [ ] **M01** Selaraskan label CSV/TSV, prioritaskan ringkasan waktu, satuan, pengenalan sinyal dan masalah penting. Semua kolom tetap dapat diperiksa.
- [ ] **M02** Tinjau Needs review, akses semua kolom, template, tombol analisis dan area gulir melalui sentuhan dan keyboard di layar sempit.
- [ ] **M03** CSV ambigu diblokir sampai Ticks dan milidetik dipilih serta pratinjau diperbarui. Buktikan durasi 2 detik, 3 baris terbaca dan 1 ditolak.
- [ ] **M04** Pada 390 × 844, gulir dan ketuk Analyze log secara nyata. Setelah tampilan stabil, kualitas dan jalur ke grafik terlihat pada demo serta CSV yang dikoreksi.
- [ ] **M05** Uji impor B tetap mengarah ke perbandingan, koreksi berulang, status sibuk, peringatan dan fokus setelah kegagalan. Verifikasi juga alur desktop.

## N · Catatan dan uji ulang

- [ ] **N01** Uji URL langsung ke #observation-notebook, tautan dari Tools dan tautan dalam sesi. Fokus sampai ke tujuan dan perpindahan dalam halaman mempertahankan log aktif.
- [ ] **N02** Tampilkan daftar tersimpan atau akses langsungnya dan pilihan catatan baru di layar awal notebook, untuk keadaan kosong, berisi dan tanpa log.
- [ ] **N03** Prioritaskan observasi, alternatif, uji berikutnya dan hasil uji ulang. Pastikan semua kolom opsional serta kontrol teknis dan cadangan masih tersedia.
- [ ] **N04** Simpan bukti sintetis, keluar, kembali di browser yang sama, buka Next test, isi Retest result dan muat ulang. Catatan diperbarui, log mentah tidak dipulihkan.
- [ ] **N05** Uji kompatibilitas catatan lama, ekspor dan impor JSON, konflik, salinan draf, pembatalan, tab lain, kuota, penyimpanan ditolak dan mode baca saja.

## E · Torque–Power Explorer

- [ ] **E01** Pada 390 × 844 dan 1440 × 900, arah, angka, unit dan tombol Calculate point terlihat penuh sebelum menggulir. Setelah ditekan, hasil mudah dilihat.
- [ ] **E02** Uji kedua arah pada 3.000 RPM. Verifikasi 100 Nm ≈ 31,415927 kW ≈ 42,129451 hp mekanis dan 100 kW ≈ 318,309886 Nm.
- [ ] **E03** Ringkas angka utama tanpa kehilangan presisi internal. Uji detail, pergantian arah, konversi bolak-balik, nilai sangat kecil, nol, batas dan masukan invalid.
- [ ] **E04** Saat torsi dicari pada 0 RPM, fokus kolom dan penjelasan terlihat bersamaan di ponsel. Penolakan baris duplikat menyebut baris dan mempertahankan isi.
- [ ] **E05** Plot tiga titik acuan. Buktikan kedua puncak sesuai rencana. Batalkan pemuatan contoh lalu pastikan teks, unit, grafik dan pilihan tidak berubah. Konfirmasi mengganti dengan 8 sampel berlabel.
- [ ] **E06** Uji kurva 200 titik, penggeser, keyboard, sentuhan, alternatif numerik, tampilan tanpa pemotongan dan pengosongan sesi saat meninggalkan halaman.

## H · Beranda dan Tools

- [ ] **H01** Pindahkan Tools setelah Home pada navigasi bersama. Periksa menu, footer, fokus keyboard, Escape dan tautan About.
- [ ] **H02** Gunakan pesan kerja yang singkat dalam bahasa Inggris serta dua tombol langsung dengan nama pekerjaan jelas. Uji URL dan kesiapan interaksi kedua tujuan.
- [ ] **H03** Tautkan notebook langsung dari Home dalam satu tindakan. Jelaskan batas penyimpanan lokal. Uji keadaan dengan dan tanpa catatan.
- [ ] **H04** Gunakan contoh hasil kedua tool dari data sintetis. Pertahankan identitas merek, komposisi rapi, kontras dan ruang yang sesuai di ponsel maupun desktop.
- [ ] **H05** Ringkas editorial menjadi maksimal tiga panduan praktis tanpa artikel berulang. Pertahankan About, Off Track, kontak dan akses ke semua artikel melalui kategori.
- [ ] **H06** Ukur Home saat stabil pada 320 × 740, 390 × 844, 1280 × 720, 1366 × 768 dan 1440 × 900. Hasil wajib 5/5 untuk dua tombol terlihat utuh dan 0/5 judul pecah di tengah kata.
- [ ] **H07** Ringkas halaman Tools. Periksa dua tombol terlihat utuh di 390 × 844 serta 1440 × 900, tautan notebook berfungsi dan masing-masing tujuan berhasil dibuka.

## C · Editorial, tautan dan SEO

- [ ] **C01** Berikan akses kontekstual lebih awal dari panduan ekspor, panduan analisis log dan NASCAR V8. Verifikasi tautan artikel terkait dua arah dan perlindungan saat meninggalkan sesi.
- [ ] **C02** Pertahankan seluruh rute dasar, artikel, aset dan fragmen lama dengan tujuan nyata. Periksa semua tautan internal, ID unik, status respons dan fokus tujuan.
- [ ] **C03** Periksa judul, deskripsi, canonical, metadata sosial, data terstruktur, sitemap, robots, tanggal modifikasi dan redirect HTTP apex/www dengan query.
- [ ] **C04** Perbarui tes untuk perubahan susunan beranda dan panduan. Pertahankan tes registri Latest, cakupan perjalanan pengguna serta pemeriksaan elemen yang benar-benar ada.

## Q · Kandidat lokal

- [ ] **Q01** Tinjau seluruh diff, cakupan file, perubahan dependensi dan pekerjaan pihak lain. Identifikasi kandidat spesifik yang akan diuji beserta basis main.
- [ ] **Q02** Buktikan instalasi bersih sesuai lockfile dan lingkungan Node 22 yang kompatibel dengan CI. Typecheck, lint dan build produksi berhasil. Jelaskan peringatan tersisa.
- [ ] **Q03** Jalankan keempat suite unit OBD, notebook, torque-power dan content. Catat jumlah tes dan hasil masing-masing.
- [ ] **Q04** Jalankan server build lokal dan semua pengujian browser Chromium. Verifikasi alur kritis di Firefox dan WebKit, termasuk regresi baru. Pastikan tidak ada kegagalan atau kasus wajib terlewat.
- [ ] **Q05** Tinjau visual seluruh ukuran dalam rencana, interaksi, keterbacaan, fokus, zoom teks dan ukuran kontrol. Rekam hasil aktual terhadap baseline.
- [ ] **Q06** Periksa privasi, navigasi lintas dokumen, share, riwayat, batas penyimpanan dan pelepasan worker. Uji 200.000 rekaman, 200 titik dan notebook mendekati batas dengan data uji lokal.
- [ ] **Q07** Rekonsiliasi hasil, perbaiki regresi, ulangi tes terhadap kandidat final dan catat keputusan LULUS beserta SHA atau identitas isi. Pastikan seluruh R–Q berjumlah 51 item sah.

## L · Integrasi dan deploy

- [ ] **L01** Perbarui pembanding origin/main, cocokkan target GitHub dan Worker, pastikan versi pemulihan serta kandidat masih tepat. Jika basis berubah, ulangi integrasi dan Q sebelum melanjutkan.
- [ ] **L02** Integrasikan kandidat lewat jalur normal yang diizinkan. Catat SHA main yang memicu deploy dan buktikan isi sesuai versi yang diuji.
- [ ] **L03** Pantau workflow Deploy to Cloudflare Workers untuk SHA yang benar sampai sukses. Simpan URL, ID run, nomor percobaan dan waktu. Selidiki run yang gagal atau dibatalkan.
- [ ] **L04** Identifikasi rilis yang aktif melalui metadata deploy dan bukti versi pada domain publik. Catat keterbatasan bila ID Worker tidak tampil. Pastikan tidak ada deploy pengganti yang belum diperiksa.

## V · Produksi dan laporan

- [ ] **V01** Periksa segera https://torquegirl.com, Home, Tools, Analyzer, worker, notebook, Explorer, satu artikel dan privasi dalam konteks bersih. Terapkan pemulihan sesuai rencana bila ada regresi serius.
- [ ] **V02** Ulangi skenario perubahan di produksi dengan data sintetis terisolasi, termasuk A/B, perlindungan data, impor mobile, buka ulang catatan, kalkulator dan kurva. Catat hasil Chromium, Firefox dan WebKit.
- [ ] **V03** Periksa seluruh rute, tautan, redirect, SEO, privasi jaringan, no-transform, riwayat dan bukti visual publik. Bandingkan ukuran beranda, Tools dan kalkulator dengan baseline dan target.
- [ ] **V04** Pastikan versi yang diperiksa tetap aktif, main dan sumber rilis dapat direkonsiliasi, tidak ada tes wajib tertinggal dan perubahan pengguna aman. Hentikan hanya proses pengujian sendiri.
- [ ] **V05** Tulis outputs/productivity/FINAL.md, periksa seluruh bukti serta tautan, perbarui progres menjadi 60/60 jika sah dan laporkan hasil, versi, URL, keterbatasan serta lokasi bukti kepada pengguna.

## Riwayat eksekusi

Tambahkan baris saat mulai, lulus, terhambat, membuka ulang atau memulihkan. Gunakan jalur relatif terhadap direktori bukti yang dicatat di atas. Untuk rilis, sertakan tautan workflow dan identitas versi yang diperiksa.

| Waktu WIB | ID | Status | Hasil aktual dan keputusan | Kandidat atau versi | Bukti | Selanjutnya |
|---|---|---|---|---|---|---|
| — | — | BELUM DIMULAI | Templat siap dipakai | — | — | R01 |

## Riwayat rilis dan pemulihan

| Waktu WIB | SHA main | Run dan percobaan | Versi sebelumnya | Versi aktif | Hasil di domain publik | Tindakan |
|---|---|---|---|---|---|---|
| — | — | — | — | — | Belum ada rilis program ini | — |
