# Goal implementasi TorqueGirl

Gunakan instruksi berikut saat memulai Goal di proyek TorqueGirl. Aktivasi Goal dengan mandat ini mencakup implementasi, pengujian, integrasi dan rilis produksi.

> Laksanakan seluruh rencana di `docs/productivity/PLAN.md` sampai perubahan terbukti berjalan di https://torquegirl.com. Kerjakan semua tugas R01–V05 di `docs/productivity/CHECKLIST.md`. Lanjutkan secara otonom dari implementasi, pengujian, koreksi, commit, integrasi ke `origin/main`, deploy melalui GitHub Actions ke Cloudflare, hingga verifikasi publik dan laporan akhir. Gunakan hanya dua tool yang sudah ada beserta notebook internal Analyzer. Pertahankan privasi lokal, isi situs berbahasa Inggris, seluruh URL dan pekerjaan pengguna.
>
> Gunakan `outputs/productivity/CHECKLIST.md` sebagai catatan progres aktif. Jika belum ada, salin templat satu kali. Jika sudah ada, periksa bukti dan lanjutkan dari item terbuka pertama yang dependensinya terpenuhi. Perbarui status, hasil, bukti, dan langkah berikutnya setiap selesai satu item. Ambil keputusan teknis rutin sendiri. Jangan menunggu persetujuan antartahap. Selidiki kegagalan, perbaiki, uji ulang, lalu lanjutkan. Jangan melemahkan pengujian atau melewati perlindungan repo.
>
> Setelah syarat rilis lokal terpenuhi, integrasikan secara aman dan ikuti workflow untuk commit rilis yang tepat sampai selesai. Jika rilis bermasalah, pulihkan produksi sesuai rencana, perbaiki penyebabnya dan ulangi verifikasi. Berhenti hanya jika ada hambatan nyata yang tidak bisa diatasi dalam wewenang yang tersedia dan tidak ada pekerjaan independen yang tersisa. Selesai berarti seluruh 60 item terbukti, versi yang benar aktif di domain publik, dan laporan akhir beserta progres dapat diperiksa.

## Berkas kerja

- [Rencana](PLAN.md) menetapkan batas produk, keputusan desain, skenario uji, syarat rilis, dan pemulihan.
- [Templat checklist](CHECKLIST.md) memuat 60 item. Simpan templat ini utuh untuk pemulihan dan penggunaan pada checkout lain.
- Catatan aktif berada di `outputs/productivity/CHECKLIST.md` pada checkout tempat Goal dimulai. Catatan dan bukti lokal tidak dipublikasikan. Jika bekerja di checkout lain, gunakan lokasi aktif yang sama dan catat lokasinya.
- Simpan laporan akhir di `outputs/productivity/FINAL.md`. Cantumkan lokasi catatan aktif dan laporan pada jawaban akhir.

Dokumen audit lokal `outputs/Audit-TorqueGirl-2026-12-14.md` memberi konteks tambahan. Seluruh kriteria implementasi dan uji yang diperlukan sudah tercantum di paket ini, termasuk bila audit lokal tidak tersedia.
