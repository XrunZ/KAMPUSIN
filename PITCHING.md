# KAMPUSIN — Materi Pitching

> **Satu pintu peluang & deadline mahasiswa.**
> Dokumen ini disusun dari kondisi aplikasi yang berjalan saat ini (`localhost:3000` + `localhost:8080`), bukan dari rencana. Semua fitur yang disebut di sini bisa langsung didemokan.

---

## Ringkasan 30 detik

Mahasiswa kehilangan peluang bukan karena tidak mampu, tapi karena informasinya tersebar di grup WhatsApp, poster Instagram, dan tautan mati tanpa tanggal tenggat. KAMPUSIN memusatkan lomba, beasiswa, course, magang, seminar, dan rekrutmen UKM dalam satu direktori terkurasi, lalu mengubah peluang yang disimpan menjadi kalender tenggat dan checklist berkas. Katalognya terbuka tanpa akun — hambatan masuk nol untuk mahasiswa yang cuma ingin melihat.

---

## Slide 1 — Masalah

**Judul: Informasinya ada, tapi tidak pernah sampai.**

- Info lomba, beasiswa, dan seminar tersebar di banyak kanal: grup chat, poster, akun organisasi, website fakultas.
- Poster biasanya tanpa tanggal tenggat yang jelas, atau tautannya sudah mati saat dibuka.
- Mahasiswa baru tidak tahu harus mulai mencari dari mana.
- Akibatnya bukan "tidak ada peluang", tapi **peluang yang terlewat** dan **berkas yang telat disiapkan**.

> Catatan pembicara: mulai dari satu cerita konkret — "kamu tahu lomba itu sehari setelah pendaftaran ditutup". Audiens mahasiswa akan langsung mengangguk.

---

## Slide 2 — Solusi

**Judul: Satu direktori, satu kalender, satu tempat menyimpan.**

Tiga langkah yang benar-benar ada di aplikasi:

| Langkah | Yang terjadi di aplikasi |
|---|---|
| **Temukan** | Katalog publik berisi 6 kanal: Lomba, Beasiswa, Course, Magang, Seminar & Workshop, UKM & Organisasi. Bisa dicari, difilter, dan diurutkan berdasarkan tenggat terdekat. |
| **Simpan** | Bookmark peluang. Bookmark otomatis masuk kalender tenggat. |
| **Siapkan** | Checklist tugas "Siapkan berkas: …" dibuat otomatis dari peluang yang tenggatnya minggu ini. |

> Catatan pembicara: tekankan bahwa katalog bisa dibuka **tanpa login**. Login hanya diminta saat pengguna ingin menyimpan dan memantau.

---

## Slide 3 — Demo Langsung (5 menit)

Urutan demo yang sudah terbukti jalan:

1. **Landing page** — perhatikan angka live: jumlah peluang aktif, jumlah kategori, dan daftar tenggat terdekat. Angka ini diambil langsung dari database, bukan hardcode.
2. **Eksplorasi tanpa login** — cari "beasiswa", filter kategori, ganti urutan ke tenggat terdekat. Buka satu detail peluang: penyelenggara, lokasi, tenggat, deskripsi, tautan resmi.
3. **Daftar / masuk** sebagai mahasiswa demo.
4. **Bookmark satu peluang** yang tenggatnya dekat.
5. **Buka Kalender & Pengingat** — peluang tadi muncul di kalender bulanan, panel tenggat terdekat, dan checklist berkas otomatis.
6. **Beranda** — rekomendasi muncul sesuai minat dan program studi yang diisi di profil, lengkap dengan alasan singkat kenapa peluang itu direkomendasikan.
7. **Pandu AI** — tanya "beasiswa buat mahasiswa semester 4 Teknik Informatika apa saja?" dan tunjukkan jawabannya memakai konteks profil.
8. **Admin** — login admin, tunjukkan ringkasan katalog (terbit / draf / arsip / pengguna / bookmark), lalu tambah satu peluang baru dan tunjukkan langsung muncul di katalog publik.

> Catatan pembicara: siapkan satu peluang baru untuk ditambahkan saat demo. Efek "saya baru mengetik ini, dan sekarang muncul di halaman publik" adalah momen paling meyakinkan.

---

## Slide 4 — Untuk Siapa

**Mahasiswa baru (semester 1–2)**
Belum tahu UKM dan kegiatan apa yang ada. Butuh direktori yang bisa dijelajah tanpa komitmen membuat akun.

**Mahasiswa aktif**
Sudah tahu mau cari apa, tapi butuh menyaring dan memantau tenggat. Ini pengguna inti bookmark + kalender.

**Organisasi & panitia**
Butuh menjangkau mahasiswa yang tepat tanpa bergantung pada algoritma media sosial.

> Catatan pembicara: jangan klaim sudah ada puluhan ribu pengguna. Yang jujur dan kuat: "kami sudah memvalidasi tiga kebutuhan ini dan ketiganya sudah punya alur di aplikasi."

---

## Slide 5 — Yang Sudah Jalan

Bagian ini adalah pembeda antara pitch dan proposal. Semua di bawah ini **sudah berfungsi**, bukan rencana.

**Untuk mahasiswa**
- Katalog publik dengan pencarian, filter 6 kategori, urutan terbaru / tenggat terdekat, dan pagination.
- Halaman detail peluang yang bisa dibaca tanpa akun.
- Registrasi, login, sesi aman, dan ganti password.
- Bookmark peluang.
- Beranda ringkasan: jumlah peluang tersimpan, deadline minggu ini, rekomendasi, dan peluang yang sedang dipantau.
- Kalender tenggat bulanan + pengingat mundur + checklist persiapan berkas.
- Halaman Komunitas & Organisasi untuk rekrutmen UKM.
- Profil: program studi, semester, minat, bio.
- **Pandu AI**: asisten berbasis Gemini yang menjawab dengan konteks profil dan katalog. Prompt-nya adaptif — pesan pendek dijawab singkat, pertanyaan serius dijawab lengkap.

**Untuk admin**
- Dashboard statistik katalog: peluang terbit, draf, arsip, jumlah pengguna, jumlah bookmark, dan peluang yang tenggatnya mendekat.
- CRUD peluang lengkap, termasuk arsip dan hapus permanen.
- CRUD kategori.
- Manajemen pengguna: ubah data, ubah role, reset password, hapus akun.

**Untuk sistem**
- Autentikasi JWT (access token 15 menit, refresh token 30 hari) dengan password di-hash bcrypt.
- Otorisasi berbasis role di backend — bukan sekadar menyembunyikan tombol di frontend.
- Rate limit: login 10 percobaan/menit, registrasi 5/menit, chat AI 12 pesan/menit.
- Security header (CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy) dan request ID di setiap respons.
- Health check `/healthz` dan `/readyz`, graceful shutdown, migrasi database otomatis saat start.

---

## Slide 6 — Arsitektur (versi satu slide)

```
Next.js 16 App Router (Server Components + Server Actions)
        │  fetch JSON
        ▼
Go REST API — modular monolith
auth · users · opportunities · categories · bookmarks · tasks · recommendations · chat · admin
        │  pgx (parameterized query)
        ▼
PostgreSQL 18 — migrasi versioned, dijalankan otomatis saat start
```

Tiga keputusan yang layak disebut:

1. **Server Components secara default.** Halaman katalog dan dashboard dirender di server, jadi data sampai ke pengguna tanpa spinner dan tanpa membocorkan token ke browser.
2. **Data fetching resilien.** Beranda memuat rekomendasi, peluang terbaru, dan bookmark secara paralel; satu endpoint gagal tidak membuat seluruh halaman blank.
3. **Modular monolith, bukan microservices.** Satu deployment, batas modul jelas. Ini pilihan sadar untuk ukuran tim dan tahap produk sekarang.

---

## Slide 7 — Kenapa Bukan Sekadar Grup WhatsApp

| | Grup chat / poster | KAMPUSIN |
|---|---|---|
| Pencarian | Scroll manual | Cari + filter kategori |
| Tenggat | Sering tidak ada | Field wajib, diurutkan, masuk kalender |
| Tautan | Mati setelah beberapa bulan | Tersimpan di detail peluang |
| Relevansi | Tergantung siapa yang kirim | Rekomendasi dari minat + prodi |
| Akurasi | Tidak ada yang memverifikasi | Dikurasi admin, ada draf & arsip |

> Catatan pembicara: jangan menyerang organisasi. Framing-nya "melengkapi kanal yang sudah ada", bukan menggantikan.

---

## Slide 8 — Model Keberlanjutan

Jujur di tahap ini: aplikasi belum punya monetisasi. Yang sudah ada adalah fondasi untuk tiga jalur:

1. **Kemitraan penyelenggara** — organisasi/penerbit lomba membayar untuk peluang yang terverifikasi dan tampil terkurasi.
2. **Layanan kampus** — kampus/fakultas memakai KAMPUSIN sebagai portal kegiatan resmi.
3. **Fitur premium mahasiswa** (nanti) — scholarship explorer dengan filter IPK/semester/prodi, learning path, dan ekspor kalender.

> Catatan pembicara: jika ditanya "dari mana duitnya", jawab bahwa prioritas sekarang adalah membuktikan retensi (bookmark → kembali membuka kalender), bukan revenue. Itu jawaban yang matang, bukan jawaban yang mengelak.

---

## Slide 9 — Yang Belum Ada (dan kami tidak mengklaimnya)

Bagian ini justru menaikkan kredibilitas.

- **Pengingat lintas kanal (email/chat)** — belum ada. Pengingat saat ini berjalan di dalam aplikasi: lonceng, kalender, dan checklist tugas.
- **Rekomendasi semantik** — rekomendasi sekarang berbasis pencocokan kategori dan minat, bukan embedding. Kami sengaja tidak menyebutnya "AI pintar".
- **Pencarian tim lomba, scholarship explorer, learning path** — masuk roadmap, belum dibangun.
- **Data katalog saat ini adalah data demo** (27 peluang, 6 kategori). Belum ada data produksi dari penyelenggara nyata.

> Catatan pembicara: bagian ini biasanya jadi pertanyaan pertama penguji. Menjawabnya lebih dulu membuat sisa sesi berjalan di atas kakimu sendiri.

---

## Slide 10 — Roadmap Berikutnya

**Jangka pendek**
- Pengajuan peluang dari organisasi dengan alur persetujuan admin.
- Ekspor kalender (`.ics`) untuk peluang tersimpan.

**Jangka menengah**
- Scholarship explorer dengan filter IPK, semester, dan program studi.
- Pencarian tim lomba antar mahasiswa dengan minat yang sama.

**Jangka panjang**
- Rekomendasi semantik setelah data dan evaluasi cukup.
- Learning path yang diturunkan dari peluang yang benar-benar diikuti pengguna.

---

## Slide 11 — Penutup

**KAMPUSIN tidak membuat peluang baru. KAMPUSIN memastikan peluang yang sudah ada tidak terlewat.**

Satu direktori. Satu kalender. Satu tempat menyimpan.

> Ajakan: buka `localhost:3000`, jelajahi katalognya tanpa akun, lalu simpan satu peluang dan lihat tenggatnya masuk kalender.

---

## Lampiran A — Akun Demo

Data seed lokal (bukan kredensial produksi):

| Peran | Email | Password |
|---|---|---|
| Mahasiswa | `mahasiswa@kampusin.dev` | `Student1234!` |
| Admin | `admin@kampusin.dev` | `Admin1234!` |


---

## Lampiran B — Antisipasi Pertanyaan

**"Bedanya dengan Instagram organisasi atau website kampus?"**
Website kampus mengumumkan, tidak membantu mahasiswa mengelola. Instagram tidak bisa dicari per kategori dan tidak punya tanggal tenggat yang terstruktur. KAMPUSIN menambahkan lapisan pengelolaan di atas informasi yang sudah ada.

**"Kenapa katalog bisa dibuka tanpa login? Nanti tidak ada datanya."**
Justru sebaliknya. Hambatan masuk nol membuat mahasiswa mau melihat dulu. Login diminta tepat saat mereka ingin menyimpan — di titik itu nilainya sudah terasa.

**"Rekomendasinya AI atau bukan?"**
Bukan. Rekomendasi mencocokkan minat dan program studi dengan kategori peluang, lalu menampilkan alasan singkat. AI hanya dipakai di Pandu, dan itu dipisahkan dengan jelas di antarmuka.

**"Kalau data peluangnya salah siapa yang bertanggung jawab?"**
Setiap peluang punya status draf, terbit, dan arsip, dan hanya bisa diubah admin. Peluang yang salah bisa diarsipkan tanpa menghapus riwayat pengguna yang sudah mem-bookmark.

**"Kenapa Go, bukan Node?"**
Satu binary, memory kecil, dan concurrency bawaan yang cocok untuk API dengan banyak request baca. Frontend tetap di ekosistem JavaScript supaya tetap satu bahasa di sisi tampilan.

**"Apa metrik keberhasilan kalian?"**
Bukan jumlah pendaftar, tapi **bookmark yang dibuka kembali sebelum tenggat**. Itu bukti bahwa masalah "peluang terlewat" benar-benar terselesaikan.

---

## Lampiran C — Catatan Teknis untuk Penguji

- Stack: Next.js 16.4 (App Router, Turbopack), TypeScript strict, Tailwind CSS v4, Go 1.27, PostgreSQL 18.
- Backend: `net/http` ServeMux, `pgx` untuk database, `golang-jwt` untuk token, `bcrypt` untuk password.
- 6 file test backend mencakup middleware rate limit, validasi, dan service.
- Pemeriksaan yang tersedia: `gofmt`, `go vet ./...`, `go test ./...`, `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- Menjalankan seluruh stack: `bash dev.sh` atau `docker compose up --build`.
- Frontend dan backend adalah dua aplikasi terpisah; kontrak API ada di `API_SPEC.md`.
