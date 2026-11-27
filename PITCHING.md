# KAMPUSIN: Materi Presentasi dan Demo Produk

> Satu direktori peluang dan kalender tenggat mahasiswa.
> Dokumen ini disusun berdasarkan aplikasi yang berjalan nyata di lingkungan lokal (`localhost:3000` dan `localhost:8080`). Seluruh alur kerja yang dijabarkan siap didemokan langsung.

---

## Ringkasan 30 Detik

Mahasiswa kerap kehilangan peluang bukan karena kurang berprestasi, melainkan karena informasi tersebar di grup obrolan, poster visual tanpa tenggat jelas, dan tautan mati. KAMPUSIN mengumpulkan lomba, beasiswa, pelatihan, magang, seminar, dan rekrutmen komunitas kampus dalam satu direktori terkurasi. Peluang yang disimpan otomatis terhubung ke kalender tenggat dan checklist persiapan berkas. Katalog dapat dijelajahi langsung tanpa kewajiban membuat akun.

---

## Slide 1: Masalah Informasi Kegiatan Kampus

**Judul: Informasinya ada, tetapi terlewat.**

- Pengumuman lomba, beasiswa, dan workshop tersebar di aneka kanal: story media sosial, grup chat jurusan, dan web fakultas.
- Poster publikasi kerap tidak mencantumkan tanggal batas akhir pendaftaran secara terstruktur.
- Mahasiswa baru kesulitan memetakan organisasi atau kegiatan yang relevan dengan minat mereka.
- Dampak nyata: mahasiswa baru mengetahui keberadaan kegiatan tepat saat pendaftaran sudah ditutup.

> Catatan pembicara: awali dengan studi kasus sederhana, misalnya pengalaman mahasiswa yang mengetahui info lomba teknologi satu hari setelah masa submisi berakhir.

---

## Slide 2: Pendekatan Solusi KAMPUSIN

**Judul: Satu direktori, satu kalender, satu alur persiapan.**

Tiga tahap interaksi utama pada aplikasi:

| Tahap | Fungsionalitas Aplikasi |
|---|---|
| **Eksplorasi** | Katalog publik dengan 6 kategori: Lomba, Beasiswa, Pelatihan, Magang, Seminar, dan Organisasi. Dilengkapi pencarian kata kunci, filter, dan pengurutan tenggat terdekat. |
| **Penyimpanan** | Bookmark peluang yang diinginkan. Data otomatis terhubung ke kalender tenggat mahasiswa. |
| **Persiapan** | Checklist tugas persiapan berkas otomatis dibentuk untuk peluang yang mendekati tenggat. |

> Catatan pembicara: garis bawahi bahwa katalog terbuka untuk umum tanpa login. Autentikasi hanya dibutuhkan saat mahasiswa ingin menyimpan atau mengelola jadwal.

---

## Slide 3: Skenario Demo Langsung (5 Menit)

Alur verifikasi yang dapat dijalankan secara langsung:

1. **Halaman Publik**: Tunjukkan statistik langsung jumlah peluang aktif, total kategori, dan tenggat terdekat yang diambil dari database.
2. **Eksplorasi Tanpa Akun**: Cari kata kunci "beasiswa", pilih filter kategori, lalu urutkan berdasarkan tenggat terdekat. Buka halaman detail untuk memeriksa jadwal, penyelenggara, dan tautan resmi.
3. **Autentikasi**: Masuk menggunakan akun mahasiswa demo.
4. **Bookmark Peluang**: Simpan satu peluang dengan tenggat terdekat.
5. **Kalender Produktivitas**: Buka halaman produktivitas untuk melihat peluang tersebut di kalender bulanan serta checklist tugas berkas.
6. **Dashboard Mahasiswa**: Periksa daftar rekomendasi yang menyesuaikan program studi dan minat di profil.
7. **Pandu AI**: Ajukan pertanyaan konsultasi (misal: "rekomendasi lomba untuk mahasiswa Teknik Informatika semester 4") dan perhatikan respons berbasis konteks.
8. **Area Admin**: Masuk ke akun administrator untuk memperlihatkan metrik katalog, membuat peluang baru, dan membuktikan pembaruan instan pada katalog publik.

---

## Slide 4: Target Pengguna

**Mahasiswa Baru (Semester 1 dan 2)**
Mengeksplorasi UKM, komunitas, dan kegiatan kampus tanpa komitmen membuat akun sejak hari pertama.

**Mahasiswa Aktif**
Menyaring peluang yang relevan dengan spesialisasi akademik, mengelola jadwal seleksi, dan memantau tenggat berkas.

**Penyelenggara dan Organisasi Kampus**
Menjangkau mahasiswa sasaran secara presisi tanpa ketergantungan pada algoritma distribusi media sosial.

---

## Slide 5: Fitur yang Telah Beroperasi

Seluruh kapabilitas berikut telah diuji dan berfungsi penuh pada codebase:

**Fitur Mahasiswa**
- Katalog publik: pencarian, filter 6 kategori, sorting tenggat, dan navigasi halaman.
- Halaman detail peluang terbuka tanpa kewajiban login.
- Manajemen sesi: registrasi, login, proteksi sesi via cookie, dan pembaruan password.
- Sistem bookmark peluang dan sinkronisasi kalender.
- Dashboard ringkasan: tenggat pekan ini, peluang tersimpan, dan rekomendasi minat.
- Kalender bulanan dan checklist berkas otomatis.
- Direktori komunitas dan rekrutmen organisasi.
- Profil akademik: pengisian jurusan, semester, bio, dan multi-kategori minat.
- Pandu AI: asisten terintegrasi Gemini yang membaca profil dan katalog terbitan.

**Fitur Administrator**
- Dashboard metrik: peluang terbit, draf, arsip, total user, bookmark aktif, dan tenggat mendekat.
- Siklus hidup peluang: buat baru, sunting, arsip (soft-delete), dan hapus permanen.
- Pengelolaan kategori kegiatan.
- Tata kelola akun pengguna: penyesuaian role, reset password, dan penghapusan akun.

**Keandalan Sistem**
- Autentikasi JWT HS256 (15 menit) dan rotasi refresh token SHA-256 (30 hari).
- Penegakan otorisasi role berbasis backend middleware.
- Pembatasan rate limit IP pada endpoint autentikasi dan chat AI.
- Security headers (CSP, X-Frame-Options, X-Content-Type-Options) dan pelacakan Request ID.
- Health check `/healthz` dan `/readyz` serta migrasi database otomatis saat inisialisasi.

---

## Slide 6: Arsitektur Sistem

```text
Next.js 16 App Router (Server Components & Server Actions)
        │  Permintaan REST JSON
        ▼
Go REST API (Modular Monolith)
auth · users · opportunities · categories · bookmarks · tasks · recommendations · chat · admin
        │  Driver pgx (Parameterized Query)
        ▼
PostgreSQL 18 (Migrasi Terversi & Dijalankan Otomatis)
```

Tiga poin arsitektur penting:
1. **Server Components Default**: Pengambilan data dilakukan di server sehingga antarmuka tiba dalam bentuk utuh tanpa eksposur rahasia token ke peramban.
2. **Pengambilan Data Resilien**: Penggunaan `Promise.allSettled` pada antarmuka memastikan kegagalan endpoint sekunder tidak merusak tampilan utama.
3. **Modular Monolith**: Struktur domain terpisah di Go mempermudah pengembangan, pengujian, dan deployment tanpa kompleksitas microservices.

---

## Slide 7: Perbandingan dengan Saluran Informasi Umum

| Aspek | Grup Chat atau Poster Medsos | KAMPUSIN |
|---|---|---|
| Penelusuran | Gulir manual dan rentan tertimbun | Pencarian instan dan filter kategori |
| Tanggal Tenggat | Kerap terlewat atau tidak jelas | Terstruktur, terurut, dan masuk kalender |
| Tautan Pendaftaran | Rentan kedaluwarsa atau hilang | Tersimpan rapi di halaman detail |
| Relevansi Sasaran | Bergantung pada pengirim pesan | Rekomendasi terarah berdasarkan minat dan jurusan |
| Verifikasi Data | Tanpa kurasi resmi | Kurasi admin dengan status draf dan arsip |

---

## Slide 8: Keberlanjutan Produk

Fokus saat ini adalah memvalidasi retensi mahasiswa (dari menyimpan peluang hingga kembali membuka kalender sebelum tenggat). Arah keberlanjutan yang disiapkan:

1. **Kemitraan Penyelenggara**: Akses publikasi terkurasi untuk institusi mitra dan sponsor lomba.
2. **Integrasi Kampus**: Penerapan sebagai direktori resmi kegiatan kemahasiswaan tingkat fakultas atau universitas.
3. **Fitur Ekstensi Mahasiswa**: Pengembangan fitur lanjutan seperti penjelajah beasiswa berbasis IPK dan ekspor kalender kegiatan.

---

## Slide 9: Batasan Transparan Ruang Lingkup

Transparansi batasan teknis saat ini:

- **Pengingat**: Pengingat beroperasi langsung di dalam aplikasi melalui badge header, panel kalender, dan daftar tugas (tidak menggunakan bot Telegram atau notifikasi email eksternal).
- **Algoritma Rekomendasi**: Rekomendasi dibangun murni berdasarkan pencocokan kategori minat dan data akademik pengguna, bukan pemodelan semantik embedding.
- **Katalog Data Awal**: Kumpulan 27 peluang dan 6 kategori merupakan seed data pengujian lokal untuk kebutuhan demonstrasi.

---

## Slide 10: Rencana Pengembangan

**Jangka Pendek**
- Formulir pengajuan kegiatan oleh organisasi mitra dengan moderasi admin.
- Fitur ekspor jadwal ke format kalender universal (`.ics`).

**Jangka Menengah**
- Penjelajah beasiswa spesifik dengan filter parameter akademik.
- Fasilitas pencarian rekan tim lomba berdasarkan kecocokan minat.

**Jangka Panjang**
- Peningkatan pemodelan rekomendasi setelah volume interaksi katalog memadai.
- Panduan persiapan tahapan lomba terpadu.

---

## Lampiran: Kredensial Demo Lokal

Akun pengujian bawaan migrasi `0004_seed_demo_users.sql`:

| Peran | Alamat Email | Password |
|---|---|---|
| Mahasiswa | `mahasiswa@kampusin.dev` | `Student1234!` |
| Admin | `admin@kampusin.dev` | `Admin1234!` |

---

## Panduan Jawaban Pertanyaan Penguji

**Mengapa katalog dibuka untuk publik tanpa kewajiban login?**
Menghilangkan hambatan akses di awal memungkinkan mahasiswa langsung merasakan manfaat informasi. Permintaan login hanya diajukan pada saat nilai fitur dirasakan nyata, yaitu saat mahasiswa memutuskan untuk menyimpan peluang.

**Apakah sistem rekomendasi menggunakan model kecerdasan buatan?**
Tidak. Rekomendasi bekerja deterministik dengan mencocokkan minat kategori mahasiswa pada profil dengan kategori peluang aktif. Kecerdasan buatan Gemini dialokasikan khusus pada asisten Pandu AI untuk konsultasi interaktif.

**Mengapa memilih Go untuk backend dan Next.js untuk frontend?**
Go menghasilkan executable tunggal yang hemat konsumsi memori dan tangguh menangani konkurensi request katalog. Next.js App Router memberikan ekosistem React modern, rendering server yang cepat, dan kenyamanan penulisan antarmuka berbasis komponen.
