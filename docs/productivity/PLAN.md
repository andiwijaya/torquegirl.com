# TorqueGirl · Rencana implementasi dan rilis

**Dasar keputusan** · Audit 14 Desember 2026 · Revisi lokal saat audit `b6e84dd` · [Instruksi Goal](GOAL.md) · [Templat pelacakan](CHECKLIST.md)

## 1. Hasil yang dituju

Pengunjung dapat langsung membuka pekerjaan yang diinginkan, mendapatkan hasil yang dapat dipahami, dan kembali untuk menguji ulang. Keunggulan TorqueGirl adalah kemampuan mengolah data otomotif di browser dengan angka, sumber waktu, dan batas interpretasi yang jelas.

| Kebutuhan | Jalur yang harus berfungsi setelah rilis |
|---|---|
| Memeriksa rekaman | Home atau Tools → Analyzer → file atau demo → validasi → kualitas data dan grafik → inspeksi waktu atau fase |
| Membandingkan pengujian | Run A dan B → cek kesesuaian → tinjau perubahan dan sinyal → pilih bukti → simpan catatan |
| Melanjutkan pengujian | Home → notebook → catatan tersimpan → Next test → Retest result → simpan perubahan tanpa memerlukan log |
| Menghitung cepat | Home atau Tools → Explorer → pilih arah → isi dua angka → hasil beserta unit → opsional periksa kurva |

**Cakupan penuh.** Semua item P1–P3 dalam audit masuk rilis. Prioritas menentukan urutan dan dampak. Notebook tetap berada di OBD2 Log Analyzer. Torque–Power Explorer tetap menangani perhitungan titik dan kurva. Pertahankan seluruh artikel, identitas TorqueGirl, URL dan antarmuka publik berbahasa Inggris. Tidak ada tool baru, akun, penyimpanan awan, pemulihan otomatis sesi, analitik di tool, diagnosis otomatis, atau perluasan fungsi mesin analisis di luar perbaikan yang diperlukan.

## 2. Urutan dan aturan kerja

| Tahap | Tujuan | Prasyarat | Butir |
|---|---|---|---:|
| R | Periksa kondisi awal, rilis sehat dan pembanding | Mulai | 5 |
| A | Selaraskan waktu, grafik dan bukti A/B | R | 6 |
| D | Lindungi data ketika diganti atau direset | R, A | 6 |
| M | Perbaiki alur impor dan hasil di ponsel | D | 5 |
| N | Percepat akses catatan dan uji ulang | A, M | 5 |
| E | Sederhanakan kalkulator dan lindungi kurva | R | 6 |
| H | Ubah positioning, beranda, navigasi dan Tools | R | 7 |
| C | Hubungkan panduan, pertahankan URL dan SEO | H | 4 |
| Q | Integrasi dan verifikasi kandidat lokal | R–C seluruhnya | 7 |
| L | Integrasi ke main dan awasi deploy Cloudflare | Q | 4 |
| V | Verifikasi domain publik dan tutup rilis | L | 5 |

**Total 60 butir.** Kerjakan sesuai urutan tabel. Jika satu jalur tertahan, lanjutkan jalur yang prasyaratnya terpenuhi. Setiap tahap produk mencakup pemeriksaan awal, implementasi, pengujian yang membuktikan hasil, serta tinjauan diff. Perubahan yang memengaruhi bukti yang sudah diterima membuka kembali item terkait. Gunakan satu catatan aktif sesuai [checklist](CHECKLIST.md).

### R · Persiapan dan reproduksi

- Periksa petunjuk repo terkini, status Git, remote, aturan integrasi dan workflow. Catat SHA awal, cabang, perubahan yang sudah ada, versi Node/npm dan rilis produksi sehat terakhir. Audit adalah pembanding historis. Periksa ulang kondisi aktual di awal eksekusi.
- Kerjakan pada cabang terpisah berawalan `codex/`, misalnya `codex/torquegirl-productivity`. Lindungi perubahan lain dan batasi staging ke berkas program ini. Jika dokumen rencana ini belum dilacak, sertakan ketiganya pada cabang kerja untuk menjaga konteks. Hindari push dokumentasi terpisah ke main.
- Gunakan data sintetis dan konteks browser uji terisolasi. Rekam tangkapan layar, posisi, nilai penting, dan kasus gagal sebelum perbaikan. Pertahankan arsip bukti yang sudah ada. Beberapa pengujian lama menulis ke nama tetap dalam `outputs/`. Gunakan checkout uji yang bersih atau arsipkan bukti terdahulu serta salin hasil per eksekusi.
- Buat pengujian regresi yang dapat membedakan perilaku sebelum dan sesudah. Jika masalah sudah hilang di revisi baru, buktikan dengan tes yang masih relevan dan catat alasannya. Jangan memaksakan penulisan ulang fitur yang sudah memenuhi kriteria.

## 3. Spesifikasi kerja

### A · Satu fase yang sama dari grafik sampai catatan

**Acuan audit A1–A2.** Pada demo 1.200 rekaman, tekan penanda jeda 12,10 detik di 01:12, pilih idle 31,4–59,9 detik, lalu *Inspect this phase in Run A*. Sebelumnya kursor sampai ke 31,4 detik tetapi grafik masih 54,9–77,0 detik, menampilkan 102 sampel dengan rata-rata 934,08 RPM.

1. Saat inspeksi, hentikan pemutaran dan tampilkan seluruh fase terpilih beserta kursor awal di grafik. Fokus dan posisi layar harus mengarahkan pengguna ke hasil. Uji pula setelah zoom, pan, reset, dan inspeksi berulang. Statistik fase contoh memuat 286 sampel dengan rata-rata sekitar 850,021 RPM. Apabila sumbu memuat ruang tambahan, jelaskan perbedaan statistik tampilan dan fase.
2. Saat pengguna sengaja menggeser grafik, tunjukkan cakupan grafik, fase, dan posisi kursor secara jelas. Pertahankan perbedaan antara bukti fase yang memiliki statistik dan bukti rentang waktu tanpa statistik fase. Bukti yang sudah disimpan tetap historis.
3. Uji dengan `tests/obd/fixtures/v3/synthetic-baseline.csv` dan `synthetic-comparison.csv`. Keduanya memiliki 161 rekaman dan waktu awal berbeda. Pilih cruise 35–55 detik pada A dan B. Harapkan GOOD MATCH, 41 sampel per rekaman dan LTFT Bank 1 sebesar 10,8% → 4,3%. Gunakan label Inggris `−6.5 percentage points` atau padanan bertanda yang sama di tampilan perubahan dan bukti. Pertahankan unit sumber untuk nilai absolut.
4. Setelah memilih LTFT di Comparison signal dan menampilkan kedua grafik, buat sinyal aktif mudah ditemukan di daftar perubahan. Tampilkan cakupan sebelum Capture. Jika LTFT belum dipilih di Build your view, berikan pilihan di tempat untuk menyertakannya tanpa menimpa sinyal lain. Uji batas jumlah sinyal, label, unit, pergantian pilihan, dan tangkapan ulang. Jangan merekam sinyal tambahan tanpa persetujuan pengguna.
5. Ubah B ke idle 10–20,5 detik. Hapus hasil aktif yang sudah tidak berlaku dan pertahankan CONDITIONS DIFFER tanpa menyajikan perubahan langsung. Bedakan salinan historis yang pernah ditangkap dari hasil aktif.

Titik tinjau meliputi `components/obd/analyzer.tsx`, `drive-analysis.tsx`, `observation-notebook.tsx`, `lib/notebook/evidence.ts`, dan pengujian drive, onboarding, notebook serta integrasi.

### D · Penggantian yang aman

**Acuan audit A5.** Saat ada pekerjaan aktif, jelaskan konsekuensi memuat demo, memilih file lain untuk A atau B, serta menghapus pemetaan. Tampilkan konfirmasi hanya saat ada pekerjaan yang berisiko tergantikan. Memilih file dari kondisi kosong tetap mudah.

- Pertahankan sesi yang sudah diterima sampai pengganti berhasil divalidasi dan diterima. Batalkan penggantian atau pilih file invalid, lalu buktikan data lama, zoom, sinyal, pemetaan, perbandingan dan draf masih dapat digunakan. Penggantian A yang sukses tidak boleh menyandangkan B atau hasil lama ke A yang baru. Penggantian B tidak boleh mengubah A.
- Periksa siklus hidup worker, revisi pratinjau dan hasil asinkron di `lib/obd/import-session.ts`, `drive-session.ts`, `worker.ts` serta kedua komponen analisis. Uji pembatalan saat sibuk, respons terlambat, penggantian cepat, batas kapasitas dan pembersihan sumber daya. Jangan menggandakan penyimpanan data mentah secara permanen.
- Bedakan Reset mapping, Delete template dan Reset templates dengan label, dampak, jumlah jika relevan dan konfirmasi tindakan destruktif. Uji batal, Escape, pemulihan fokus dan kegagalan penyimpanan. Gunakan template uji sendiri dalam profil terisolasi.

### M · Impor dan hasil pertama di ponsel

**Acuan audit A3.** Di 390 × 844, tombol Analyze log muncul di sekitar y=4.047 px. Saat ditekan setelah menggulir manual, awal layar berpindah ke y=5.155 px sedangkan judul grafik ada di y=2.073 px.

- Perjelas dukungan CSV/TSV pada kontrol impor. Ringkas pemetaan awal menjadi waktu, durasi, kolom, unit, masalah yang memblokir dan peringatan. Tonjolkan Needs review saat relevan dan pertahankan akses ke semua kolom, termasuk jika tidak ada yang perlu ditinjau. Jadikan pengelolaan template sekunder. Hindari area gulir bersarang yang menyulitkan navigasi.
- Jaga persetujuan eksplisit dan kewajiban memperbarui pratinjau setelah koreksi. Untuk `tests/obd/fixtures/v2/generic-ambiguous.csv`, buktikan status awal terblokir. Pilih Ticks dan elapsed milliseconds, perbarui pratinjau, lalu periksa durasi 2 detik, 3 rekaman terbaca dan 1 ditolak.
- Setelah impor A diterima, arahkan fokus ke ringkasan kualitas dengan akses jelas ke grafik, termasuk sesudah seluruh hasil asinkron muncul. Saat menerima B, pertahankan pengguna di alur perbandingan. Uji ketukan dari posisi gulir nyata dan ukur apa yang terlihat sesudahnya.

### N · Notebook untuk kunjungan ulang

**Acuan audit A4.** Di ponsel, jarak antara judul notebook dan daftar tersimpan mencapai 3.737 px. Sediakan jalur ke daftar atau catatan baru pada layar awal bagian `#observation-notebook`. Pertahankan jalur dari beranda, halaman Tools, artikel dan dari dalam sesi aktif. Tautan dalam dokumen yang sama tidak boleh memuat ulang log.

Utamakan pertanyaan, observasi, penjelasan alternatif, Next test dan Retest result. Kelompokkan detail teknis, identitas, cadangan dan penghapusan. Seluruh kolom tetap opsional. Uji siklus simpan eksplisit, keluar, kembali tanpa log, buka catatan, isi hasil uji ulang, lalu simpan dan baca kembali. Gunakan browser uji dengan penyimpanan yang sama untuk perjalanan ini.

Pertahankan kompatibilitas catatan dan cadangan yang sudah ada, pemisahan draf, konflik antar-tab, konfirmasi, batas ukuran, perilaku saat penyimpanan tidak tersedia, ekspor JSON dan pratinjau impor. Hanya catatan ringkas dan konfigurasi pemetaan yang sengaja disimpan boleh bertahan. Persyaratan ini berlaku pada data uji maupun data pengguna.

### E · Kalkulator dan kurva

**Acuan audit E1–E3.** Di 390 × 844, tombol hitung mulai pada y=1.319 px. Di 1440 × 900 posisinya y=936 px. Letakkan arah, dua angka, unit, dan tombol hitung di layar pertama pada kedua ukuran tersebut. Sajikan hasil langsung dalam jangkauan, dan pindahkan batas teknis ke bantuan ringkas. Jelaskan nilai yang dipakai saat beralih arah kalkulasi.

- Validasi terhadap acuan SI independen. 100 Nm pada 3.000 RPM menghasilkan sekitar 31,415927 kW atau 42,129451 hp mekanis. 100 kW pada 3.000 RPM menghasilkan sekitar 318,309886 Nm. Gunakan presisi perhitungan penuh, tampilan utama ringkas dan angka rinci yang dapat diakses. Jangan mengubah masukan valid hanya karena pembulatan tampilan. Uji konversi bolak-balik, nilai kecil, nol, batas domain dan masukan invalid.
- Saat mencari torsi pada 0 RPM, kolom dan alasan penolakan harus terlihat bersama serta terhubung secara aksesibel. Pertahankan keterangan baris saat data kurva salah. Jangan menyamakan hp mekanis dengan PS.
- Plot 1.000/205, 2.500/190, 4.000/175 dalam RPM/Nm menggunakan angka tanpa pemisah ribuan pada input. Harapkan puncak torsi 205 Nm pada 1.000 RPM dan daya sekitar 73,303829 kW pada 4.000 RPM. Jika pengguna membatalkan Load synthetic sample, teks, unit, grafik dan titik terpilih tetap utuh. Jika disetujui, tampilkan delapan sampel berlabel sintetis. Pertahankan alternatif numerik, penggeser, keyboard, sentuhan serta dukungan hingga 200 titik.

Tinjau `components/torque-power/explorer.tsx`, gaya halaman, `lib/torque-power/`, pengujian matematika dan kurva serta `tests/browser/torque-power.spec.ts`. Untuk perubahan presentasi, pertahankan kontrak perhitungan.

### H · Beranda, navigasi dan Tools

**Baseline.** Kedua tombol langsung terlihat bersama pada 0 dari 5 ukuran beranda dan 0 dari 2 ukuran halaman Tools. Judul pecah di tengah kata pada kelima ukuran. Beranda setinggi 16.604 px di 390 × 844 serta 12.839 px di 1440 × 900. Tiga kartu terbaru dan sembilan sorotan besar menampilkan sepuluh artikel unik.

1. Urutkan navigasi menjadi Home, Tools, Technology, Engines, Off Track, About. Selaraskan header, menu dan footer. Pertahankan fokus, Escape, sentuhan, navigasi keyboard, tautan legal dan kontak.
2. Gunakan pesan Inggris yang langsung memperlihatkan pekerjaan. Titik awal yang disarankan adalah **Work with your car’s data.** Sediakan tombol **Analyze OBD2 logs** dan **Calculate torque & power** yang masing-masing membuka tool dalam satu tindakan. Tambahkan tautan sekunder yang jelas ke notebook yang sudah ada. Beri keterangan singkat tentang privasi dan apa yang tersimpan.
3. Pertahankan warna, karakter, fotografi dan identitas TorqueGirl. Beri ruang utama pada manfaat dan contoh hasil dari demo. Gunakan angka yang telah diuji, tandai data sintetis, dan jangan membaca penyimpanan lokal dari halaman editorial. Hindari ruang kosong, blok promosi berulang, serta judul dan tombol yang patah di tengah kata.
4. Susun isi beranda menjadi pembuka, contoh manfaat kedua tool, maksimal tiga panduan praktis yang berbeda, identitas merek dan penutup. Pengantar Tools harus lebih singkat dari jalur ke pekerjaannya. Hindari pengulangan artikel di beranda dan pertahankan jangkauan seluruh artikel melalui kategori.
5. Ukur saat halaman stabil, menu tertutup, skala standar, posisi gulir nol, tanpa menggeser layar ke elemen. Tombol harus tampak utuh, tidak tertutup, dapat difokuskan dan berfungsi. Kriteria wajib beranda adalah 320 × 740, 390 × 844, 1280 × 720, 1366 × 768, 1440 × 900. Kriteria wajib Tools adalah 390 × 844 dan 1440 × 900. Bandingkan tinggi dan jumlah penempatan artikel dengan baseline. Jangan mengecilkan teks atau menyembunyikan luapan demi melewati tes.

### C · Artikel dan keberlanjutan URL

Pada panduan ekspor, panduan pembacaan OBD2 dan artikel NASCAR V8, tawarkan jalur kerja pada pembahasan relevan pertama. Pertahankan jalur timbal balik seluruh artikel terkait. Jika membaca panduan saat sesi aktif, beri tahu dampak meninggalkan halaman atau sediakan jalur baca yang menjaga sesi secara aman.

Jaga 19 rute yang ada saat audit dan rute sah yang ditambahkan sesudahnya. Inventarisasi dari registri artikel, tool dan sitemap terbaru. Pertahankan tujuan fragmen lama dengan satu ID per tujuan dan konten yang bermakna, termasuk `#top`, `#explore`, `#tools`, `#latest`, `#how-it-works`, `#featured`, `#engine-legends`, `#technology`, `#obd2`, `#obd2-comparison`, `#obd2-codes`, `#obd2-live-data`, `#about`, dan `#follow`. Gunakan bagian panduan atau daftar ringkas jika sorotan besar dihapus. Periksa canonical, metadata sosial, data terstruktur, aset, sitemap, robots dan redirect HTTP apex/www menuju HTTPS dengan path dan query utuh. Sesuaikan tanggal modifikasi hanya untuk halaman yang benar-benar berubah.

**Kontrak tes yang harus ditinjau.** `navigation.spec.ts`, `obd-learning.spec.ts` dan `content-integration.spec.ts` masih mengasumsikan kartu Latest kronologis, tautan tertentu di `#explore` dan `#tools`, serta struktur lama. Perbarui pengujian untuk perilaku baru dengan bukti setara atau lebih kuat. Pastikan pemilihan panduan berbeda dari logika Latest yang tetap diuji di `tests/content/registry.test.ts`. Ganti pemeriksaan kelas yang sudah hilang dengan pemeriksaan elemen nyata. Hindari tes yang lulus karena tidak menemukan elemen apa pun.

## 4. Q · Syarat sebelum integrasi produksi

**Rujukan repo.** `package.json`, `playwright.config.ts`, `scripts/run-framework.mjs`, `next.config.ts`, `proxy.ts`, dan `.github/workflows/deploy-cloudflare.yml`. Periksa ulang saat eksekusi. Saat perencanaan, mesin lokal memakai Node 24 dan workflow memakai Node 22. Verifikasi kandidat dengan versi Node 22 yang memenuhi syarat repo (minimal 22.13) seperti lingkungan rilis. Catat versi tepat dan pemilihan profil. Hindari perubahan runtime global yang tidak diperlukan.

| Urutan | Pemeriksaan pada kandidat final | Bukti minimum |
|---|---|---|
| 1 | Tinjau diff, `git diff --check` terhadap basis integrasi, perubahan dependensi, ruang lingkup dan SHA atau identitas isi kandidat | Daftar berkas, ringkasan perubahan, hasil pemeriksaan |
| 2 | Lakukan `npm ci` dari lockfile di checkout uji bersih. Jalankan `npm run typecheck`, `npm run lint`, `npm run test:obd`, `npm run test:notebook`, `npm run test:torque-power`, `npm run test:content` | Kode keluar dan jumlah hasil per suite. Nol error. Pisahkan peringatan lama dan baru, selesaikan regresi |
| 3 | Jalankan `npm run build`. Untuk profil portable gunakan `node node_modules/vinext/dist/cli.js start --port 5184` dan cek respons di `http://127.0.0.1:5184` | Log build, URL, versi, dan pemeriksaan konten kandidat. Jika port terpakai, pilih port kosong dan sesuaikan URL tes |
| 4 | Atur `OBD_TEST_URL` ke server build lokal. Pilih `OBD_TEST_BROWSER` sesuai matriks. Jalankan `npm run test:browser` di Chromium, lalu suite lintas browser yang ditentukan di bawah | Laporan per browser, hasil yang diperiksa, screenshot dan kegagalan awal serta pengujian ulang |
| 5 | Ulangi uji beban relevan pada 200.000 rekaman, 200 titik kurva, notebook 100 catatan dekat 512.000 byte, termasuk penggantian log | Responsivitas dibanding basis dengan data dan kondisi sama, tidak ada crash, kebocoran worker atau kerusakan data. Jalankan benchmark OBD yang relevan bila jalur mesin berubah |

**Matriks browser.** Chromium menjalankan semua spesifikasi, termasuk regresi baru. Firefox dan WebKit menjalankan skenario kritis yang sama untuk inspeksi, perbandingan, penggantian, impor, notebook, kalkulator, beranda dan privasi. Pilih spesifikasi atau judul aktual melalui daftar tes Playwright. Catat hasil per skenario dan pastikan filter menjalankan kasus yang dimaksud. Rute tambahan, papan ketik, sentuhan, fokus, kontras, target kontrol utama minimal 44 × 44 px, kemampuan memperbesar teks dan tampilan tanpa luapan diperiksa pada ukuran audit serta 375 × 812, 430 × 932, 768 × 1024, 844 × 390 dan 1440 × 1000. Pertahankan keterjangkauan kontrol pada lanskap sempit. Periksa gambar hasil tes secara visual.

**Privasi wajib.** Gunakan konteks uji kosong dan teks penanda sintetis. Uji navigasi dari artikel dan Tools, kunjungan langsung, reload, Back/Forward, sesi A/B, input kurva, catatan dan cadangan. Periksa bahwa log, nama file, nilai, draf dan ringkasan tidak terkirim di URL atau jaringan. Share Tool hanya memuat URL publik. Cek pengecualian analitik aplikasi dan injeksi edge serta `Cache-Control: no-transform` pada kedua tool, termasuk varian garis miring dan query. Hindari menyimpan rahasia dalam bukti.

**Keputusan rilis.** Seluruh 51 butir R sampai Q memerlukan bukti yang masih berlaku. Perbaiki kegagalan, investigasi hasil tidak konsisten, pertahankan rekaman gagal awal, dan ulangi pengujian yang terpengaruh serta pemeriksaan akhir pada kandidat terkini. Tes wajib yang belum dijalankan tetap terbuka. Selesaikan masalah pada penyebabnya tanpa menghapus cakupan, menurunkan ekspektasi, atau mematikan pemeriksaan privasi. Jangan menjalankan `npm run deploy:cloudflare` untuk pengujian lokal.

## 5. L · Integrasi dan deploy

1. Perbarui referensi remote, bandingkan kandidat dengan `origin/main` terbaru dan cocokkan target `andiwijaya/torquegirl.com`. Jika basis berubah, integrasikan perubahan sah dengan aman, ulas kembali dan ulangi Q pada hasil integrasi. Identifikasi versi produksi sebelumnya yang terverifikasi sehat dan cara memulihkannya sebelum rilis.
2. Gunakan mekanisme integrasi yang diizinkan repo. Jika diperbolehkan, integrasikan kandidat yang diuji melalui pembaruan main secara normal. Jika cabang dilindungi, ikuti PR, pemeriksaan wajib dan mekanisme merge yang berlaku. Jangan melakukan force push, bypass, mengubah izin atau menimpa pekerjaan lain. Jika SHA merge berbeda, bandingkan isi hasil merge terhadap kandidat yang diuji dan verifikasi ulang perubahan aktual.
3. Saat perencanaan, push ke `main` memicu **Deploy to Cloudflare Workers** yang menjalankan instalasi lalu build dan deploy ke Worker `torquegirl-com`. Workflow tidak menjalankan rangkaian QA di atas. Jangan memicu deploy kedua ketika run yang sesuai sudah berjalan. Catat SHA main, URL/ID run, percobaan, waktu, dan hasil pekerjaan deploy. Gunakan kanal GitHub yang tersedia dan berwenang. Pantau hingga status akhir.
4. Workflow menggunakan pembatalan otomatis untuk run terdahulu. Bila run dibatalkan, cari penggantinya dan periksa apakah commit baru masih memuat pekerjaan yang benar. Jika gagal, bedakan kegagalan infrastruktur sementara dari cacat kandidat. Ulangi run yang sama hanya jika aman dan masih relevan. Untuk perubahan kode, kembali ke tahap terkait dan Q.
5. Hubungkan SHA, run sukses, identitas versi Cloudflare bila tersedia, dan bukti perilaku publik yang membedakan rilis ini. Jika metadata Worker tidak dapat dibaca, gunakan bukti gabungan dari log deploy, artefak atau aset unik versi dan uji publik. Catat batas verifikasi. Status sukses di CI saja belum cukup.

## 6. V · Verifikasi produksi dan pemulihan

**Segera setelah deploy.** Buka [domain publik](https://torquegirl.com/) dengan konteks bersih. Periksa Home, Tools, kedua tool, notebook, satu artikel, pemuatan worker, perhitungan sederhana dan privasi. Bila hasil masih lama, bedakan cache, propagasi, salah target dan run pengganti. Verifikasi ulang dengan permintaan segar. Jangan menganggap halaman preview sebagai bukti produksi.

**Verifikasi lengkap.** Atur `OBD_TEST_URL` ke `https://torquegirl.com`. Jalankan pengujian produksi yang aman dengan data sintetis dalam profil terisolasi dan satu worker sesuai konfigurasi. Cakup seluruh alur perubahan pada Chromium, skenario kritis Firefox/WebKit, daftar rute aktual, redirect, header, tautan dan tampilan sebelum/sesudah. Uji berbagi dengan memeriksa URL tanpa mengirim pesan. Batasi uji beban ke lingkungan lokal. Simpan pembanding kelima ukuran beranda serta dua ukuran Tools dan kalkulator. Verifikasi ulang versi yang aktif sebelum menutup Goal.

**Bila ditemukan regresi.**

- Jika deploy gagal dan versi lama masih sehat, pertahankan versi itu sambil memperbaiki kandidat. Jika produksi baru mengalami kebocoran data, hilangnya pekerjaan, hasil material keliru atau alur inti tidak berfungsi, prioritaskan pemulihan layanan.
- Konfirmasi versi yang sedang melayani pengguna dan keberadaan perubahan pihak lain. Gunakan pemulihan versi sehat yang sudah diverifikasi melalui mekanisme resmi yang tersedia, atau revert terbatas atas perubahan rilis ini melalui jalur normal. Jangan memulihkan versi lama di atas pekerjaan baru milik orang lain. Jika diperlukan, gunakan perbaikan terarah di atas versi terkini. Selaraskan kembali main dan produksi serta periksa kesehatan domain setelah pemulihan.
- Catat insiden, buka kembali item terdampak termasuk Q/L/V, koreksi penyebab, uji dan rilis ulang. Pemulihan yang sukses belum menuntaskan Goal. Bila satu-satunya jalan memerlukan akses eksternal yang belum tersedia, simpan progres dan bukti, tuntaskan pekerjaan independen, lalu sebutkan tindakan minimum yang diperlukan.

**Laporan akhir.** Tulis `outputs/productivity/FINAL.md` berisi cakupan, perbandingan baseline dengan hasil ukur, jalur uji dan jumlah lulus/gagal/dilewati per browser, hasil pemeriksaan privasi, SHA awal dan akhir, run rilis, bukti versi aktif, tautan publik, status Git, pemulihan jika ada, keterbatasan dan lokasi bukti. Hentikan hanya server atau proses uji milik eksekusi ini. Hindari commit status pascadeploy yang memicu rilis baru.

**Validasi perilaku pengguna setelah rilis.** Audit mengusulkan uji pemahaman 5 detik, kalkulasi 30 detik, demo 2 menit, pencarian catatan 30 detik dan observasi kebutuhan alami selama 14 hari. Catat sebagai hipotesis riset terpisah. Uji otomatis tidak membuktikan retensi atau waktu pengguna nyata. Studi ini berada di luar mandat Goal dan tidak menahan rilis.
