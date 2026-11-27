# KAMPUSIN: Portal Peluang dan Kalender Tenggat Mahasiswa

> Direktori terkurasi untuk lomba, beasiswa, pelatihan, magang, seminar, dan komunitas kampus, dilengkapi kalender tenggat dan checklist persiapan berkas.

Repository ini berisi source code monorepo KAMPUSIN (frontend Next.js dan backend Go). Untuk panduan khusus coding agent, baca `AGENTS.md`.

---

## 1. Fitur Utama

### Pengalaman Mahasiswa
- **Eksplorasi Publik Tanpa Akun**: Jelajah katalog, pencarian kata kunci, filter kategori, pengurutan tenggat terdekat, dan pagination tanpa wajib login.
- **Detail Peluang Terverifikasi**: Menampilkan nama penyelenggara, tenggat pendaftaran, lokasi pelaksanaan, jadwal kegiatan, deskripsi lengkap, dan tautan resmi.
- **Penyimpanan dan Kalender Tenggat**: Simpan peluang dengan satu klik. Peluang tersimpan otomatis terpetakan ke kalender bulanan dan panel tenggat terdekat.
- **Checklist Tugas Persiapan**: Pembuatan tugas terstruktur untuk melacak kelengkapan berkas sebelum tenggat tiba.
- **Pengingat Dalam Aplikasi**: Indikator lonceng notifikasi untuk memantau tugas aktif dan peluang yang mendekati tenggat.
- **Rekomendasi Berbasis Minat**: Penyesuaian rekomendasi peluang berdasarkan kombinasi program studi dan kategori minat mahasiswa.
- **Asisten Pandu AI**: Konsultasi peluang kampus didukung Google Gemini dengan injeksi konteks profil akademik dan data katalog yang relevan.
- **Pengaturan Profil**: Pengelolaan data akademik (prodi, semester, bio, minat) dan pembaruan password akun.

### Pengelolaan Admin
- **Dashboard Ringkasan Katalog**: Metrik langsung jumlah peluang terbit, draf, arsip, total pengguna, bookmark aktif, dan tenggat mendekat.
- **Manajemen Peluang**: Form pembuatan, pembaruan, pengarsipan (soft-delete), dan penghapusan permanen.
- **Manajemen Kategori**: CRUD kategori kegiatan kampus.
- **Manajemen Pengguna**: Pencarian pengguna, penyesuaian role akun, reset password, dan penghapusan akun.

---

## 2. Tech Stack

| Layer | Komponen & Versi | Catatan Arsitektur |
|---|---|---|
| **Frontend** | Next.js 16.4 (App Router), React 19, TypeScript strict, Tailwind CSS v4, Lucide React | Server Components secara default, Server Actions untuk mutasi data, leaf client components untuk interaktivitas. |
| **Backend** | Go 1.27, `net/http` ServeMux, `pgx/v5`, `golang-jwt/v5`, bcrypt | Modular monolith, clean architecture (handler, service, repository), parameterized SQL queries. |
| **Database** | PostgreSQL 18 | Migrasi SQL terversi dan dijalankan otomatis saat backend melakukan inisialisasi koneksi. |
| **AI Assistant** | Google Gemini REST API (`gemini-3-flash-preview`) | API key tersimpan di server (`GEMINI_API_KEY`), prompt adaptif, sanitasi output. |

Frontend dan backend beroperasi sebagai service terpisah dan berkomunikasi via REST API berformat JSON standar (`{ data, meta }` / `{ error }`).

---

## 3. Struktur Direktori Monorepo

```text
KAMPUSIN/
├── backend/
│   ├── cmd/api/main.go          # Inisialisasi konfigurasi, DB, router, graceful shutdown
│   ├── internal/
│   │   ├── config/              # Validasi environment variables
│   │   ├── modules/             # admin, auth, bookmarks, categories, chat,
│   │   │                        # opportunities, recommendations, tasks, users
│   │   ├── platform/            # database pool, runner migrasi, middleware HTTP
│   │   └── shared/              # utilitas authx (JWT/bcrypt) dan httpx (JSON handler)
│   └── migrations/              # Berkas migrasi SQL (0001_init.sql s.d. 0005_tasks.sql)
├── frontend/
│   ├── src/
│   │   ├── app/                 # Next.js App Router (route groups, server actions, proxy)
│   │   ├── components/          # Komponen UI, layout, dan fitur interaktif
│   │   └── lib/                 # HTTP client, cookie session, helper utilitas
│   └── public/                  # Asset ikon dan logo resmi
├── dev.sh                       # Script bash untuk menjalankan PostgreSQL, Go, dan Next.js
└── docker-compose.yml           # Konfigurasi container untuk development lokal
```

---

## 4. Panduan Menjalankan Sistem

### Kebutuhan Awal
- Go 1.27+
- Node.js 24+ (dan npm)
- PostgreSQL 16+ atau Docker Engine

### Opsi A: Menggunakan Script Otomatis (Direkomendasikan)

Script `dev.sh` akan memastikan service PostgreSQL lokal aktif, mengompilasi backend Go di port `:8080`, dan menjalankan server Next.js di port `:3000`:

```bash
bash dev.sh
```

### Opsi B: Menggunakan Docker Compose

```bash
docker compose up --build
```

### Opsi C: Menjalankan Manual per Service

1. **Database PostgreSQL**
   Pastikan PostgreSQL aktif pada port `5432` dengan database `kampusin` dan kredensial yang sesuai.

2. **Backend API (Go)**
   ```bash
   cd backend
   cp .env.example .env
   # Sesuaikan DATABASE_URL, JWT_SECRET, dan GEMINI_API_KEY di .env
   go run ./cmd/api
   ```
   API akan berjalan di `http://localhost:8080` dan otomatis mengeksekusi migrasi tabel.

3. **Frontend (Next.js)**
   ```bash
   cd frontend
   cp .env.example .env.local
   npm install
   npm run dev
   ```
   Aplikasi dapat diakses melalui browser di `http://localhost:3000`.

---

## 5. Akun Pengujian Lokal (Seed Data)

Data migrasi `0004_seed_demo_users.sql` menyediakan dua akun awal untuk keperluan pengujian dan demonstrasi:

| Peran Akun | Alamat Email | Password | Hak Akses |
|---|---|---|---|
| **Mahasiswa** | `mahasiswa@kampusin.dev` | `Student1234!` | Dashboard, kalender tenggat, bookmark, rekomendasi, Pandu AI, pengaturan profil. |
| **Admin** | `admin@kampusin.dev` | `Admin1234!` | Dashboard admin, kurasi peluang, pengelolaan kategori, dan manajemen pengguna. |

*Catatan: Akun dan peluang awal ini merupakan seed pengujian lokal dan tidak memuat data rahasia produksi.*

---

## 6. Verifikasi Kualitas dan Pengujian

Jalankan perintah pengujian berikut sebelum mengirimkan kontribusi atau perubahan kode:

```bash
# Pengujian Backend (Go)
cd backend
gofmt -l .
go vet ./...
go test ./...

# Pengujian Frontend (Next.js)
cd ../frontend
npm run lint
npx tsc --noEmit
npm run build
```

---

## 7. Indeks Dokumentasi Teknis

| Dokumen | Lingkup Pembahasan |
|---|---|
| `AGENTS.md` | Pedoman teknis dan batasan implementasi untuk AI Coding Agent. |
| `PROJECT.md` | Latar belakang masalah, sasaran produk, dan batasan cakupan fitur. |
| `ARCHITECTURE.md` | Diagram alur sistem, modul backend, proteksi sesi, dan penanganan AI. |
| `API_SPEC.md` | Kontrak spesifikasi endpoint REST API (`/api/v1`) yang aktif. |
| `DATABASE.md` | Skema relasional PostgreSQL, indeks performa, dan relasi tabel. |
| `FRONTEND.md` | Struktur route App Router, manajemen cookie sesi, dan hierarki komponen. |
| `BACKEND.md` | Arsitektur modular monolith Go, middleware proteksi, dan pengujian unit. |
| `DESIGN.md` | Token warna, sistem tipografi, dan panduan antarmuka tanpa dekorasi berlebih. |
| `ROADMAP.md` | Milestone pengembangan yang sudah rampung dan rencana berikutnya. |
| `PITCHING.md` | Ringkasan narasi produk dan demo alur kerja platform. |

---

## 8. Standar Keamanan dan Keandalan

1. **Privasi Kredensial**: API key, token JWT, dan string koneksi database hanya dibaca dari environment variable sisi server, tidak pernah terekspos ke bundle JavaScript klien.
2. **Proteksi Sesi**: Token autentikasi disimpan dalam cookie dengan atribut `HttpOnly`, `SameSite=Lax`, dan `Secure` pada mode produksi. Refresh token dirotasi setiap penggunaan dan disimpan dalam bentuk hash SHA-256.
3. **Otorisasi Server-Side**: Validasi hak akses role (`student` vs `admin`) ditegakkan di level middleware HTTP Go, bukan sebatas menyembunyikan tombol pada antarmuka.
4. **Resiliensi Data**: Operasi fetch data lintas endpoint pada halaman server Next.js memanfaatkan `Promise.allSettled` agar kegagalan parsial tidak memutus rendering halaman utama.
