# KAMPUSIN — Portal Peluang Mahasiswa

> **Satu pintu peluang & deadline mahasiswa.**
> Direktori lomba, beasiswa, course, magang, seminar, dan komunitas kampus — lengkap dengan pencatat tenggat.

Dokumen ini adalah pintu masuk repository. Untuk aturan kerja AI coding agent, baca `AGENTS.md` lebih dulu.

---

## 1. Apa yang ada di aplikasi ini

**Untuk mahasiswa**
- Katalog peluang yang bisa dijelajah **tanpa akun**: pencarian, filter kategori, urutan terbaru atau tenggat terdekat, pagination.
- Halaman detail peluang: penyelenggara, lokasi, jadwal, tenggat, deskripsi, tautan pendaftaran.
- Bookmark peluang, lalu otomatis masuk kalender tenggat.
- Kalender bulanan, panel tenggat terdekat, checklist tugas persiapan berkas.
- Notifikasi lonceng berisi tenggat bookmark dan tugas yang belum selesai.
- Rekomendasi berdasarkan minat dan program studi, disertai alasan singkat.
- **Pandu AI** — asisten Gemini yang menjawab dengan konteks profil dan katalog.
- Profil: nama, program studi, semester, bio, minat kategori, ganti password.

**Untuk admin**
- Dashboard statistik katalog: terbit, draf, arsip, pengguna, bookmark, tenggat mendekat.
- CRUD peluang (termasuk arsip dan hapus permanen).
- CRUD kategori.
- Manajemen pengguna: ubah identitas, ubah role, reset password, hapus akun.

---

## 2. Technology stack

| Lapisan | Teknologi |
|---|---|
| Frontend | Next.js 16.4 (App Router, Turbopack), React 19, TypeScript strict, Tailwind CSS v4, lucide-react |
| Backend | Go 1.27, `net/http` ServeMux, `pgx/v5`, `golang-jwt/v5`, bcrypt, `godotenv` |
| Database | PostgreSQL 18, migrasi SQL versioned yang dijalankan otomatis saat start |
| AI | Google Gemini REST API (`v1beta`, default `gemini-3-flash-preview`) |

Arsitektur: frontend dan backend adalah dua aplikasi terpisah. Backend memakai pendekatan modular monolith.

---

## 3. Struktur repository

```text
KAMPUSIN/
├── backend/
│   ├── cmd/api/main.go          # entrypoint API
│   ├── internal/
│   │   ├── config/              # pembacaan environment
│   │   ├── modules/             # admin, auth, bookmarks, categories, chat,
│   │   │                        # opportunities, recommendations, tasks, users
│   │   ├── platform/            # database, httpserver (middleware)
│   │   └── shared/              # httpx, authx
│   └── migrations/              # 0001_init … 0005_tasks
├── frontend/
│   └── src/
│       ├── app/                 # route App Router + Server Actions
│       ├── components/          # ui, layout, features
│       └── lib/                 # api, auth, utils
├── dev.sh                       # jalankan PostgreSQL + backend + frontend
└── docker-compose.yml           # stack lengkap
```

---

## 4. Menjalankan development

Prasyarat: Go 1.27+, Node.js 24+, PostgreSQL 16+ (atau Docker).

### Cara cepat (seluruh stack)

```bash
bash dev.sh
```

`dev.sh` menyalakan PostgreSQL lokal, build + menjalankan API di `:8080`, lalu `npm run dev` di `:3000`.

### Manual

```bash
# 1. Database
docker compose up -d db

# 2. Backend — migrasi berjalan otomatis saat start
cd backend
cp .env.example .env
go run ./cmd/api          # http://localhost:8080

# 3. Frontend
cd ../frontend
cp .env.example .env.local
npm install
npm run dev               # http://localhost:3000
```

Seluruh stack sekaligus: `docker compose up --build`.

### Akun demo (seed lokal)

| Peran | Email | Password |
|---|---|---|
| Mahasiswa | `mahasiswa@kampusin.dev` | `Student1234!` |
| Admin | `admin@kampusin.dev` | `Admin1234!` |

Seed juga mengisi 6 kategori dan 27 peluang contoh untuk keperluan demo.

---

## 5. Pemeriksaan yang tersedia

```bash
cd backend  && gofmt -l . && go vet ./... && go test ./...
cd frontend && npm run lint && npx tsc --noEmit && npm run build
```

Test backend saat ini mencakup `authx`, `httpx`, middleware HTTP (termasuk rate limit), service `opportunities`, `tasks`, dan `chat`.

---

## 6. Dokumentasi

| File | Isi |
|---|---|
| `AGENTS.md` | Aturan kerja dan batasan untuk AI coding agent |
| `PROJECT.md` | Masalah, target pengguna, modul, dan ruang lingkup produk |
| `ARCHITECTURE.md` | Arsitektur sistem, modul backend, alur request dan autentikasi |
| `FRONTEND.md` | Peta route, pola rendering, komponen, dan konvensi UI |
| `BACKEND.md` | Struktur Go, konvensi API, konfigurasi, keamanan, testing |
| `DATABASE.md` | Skema tabel, constraint, index, dan data seed |
| `API_SPEC.md` | Kontrak REST API yang benar-benar berjalan |
| `DESIGN.md` | Sistem desain biru modern (warna, tipografi, komponen) |
| `DESIGN_SYSTEM.md` | Ringkasan token desain |
| `ROADMAP.md` | Status pengerjaan dan rencana berikutnya |
| `WEB_CREDENTIALS_AND_HIGHLIGHTS.md` | URL lokal, akun demo, dan highlight fitur |
| `PITCHING.md` | Materi pitching produk |

---

## 7. Prinsip penting

1. Jangan menganggap data contoh sebagai data produksi — seed demo selalu ditandai jelas.
2. Jangan menaruh token, API key, atau kredensial di source code.
3. Kontrak API antara Next.js dan Go harus tetap konsisten.
4. Validasi dan otorisasi final ada di backend, bukan di frontend.
5. Jika keputusan produk belum ditentukan, pilih solusi paling sederhana yang aman dan dokumentasikan asumsinya.
