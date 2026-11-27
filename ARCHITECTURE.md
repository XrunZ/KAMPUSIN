# ARCHITECTURE.md: Arsitektur Sistem

## 1. Gambaran umum

KAMPUSIN terdiri dari dua aplikasi terpisah dan satu database:

- **Web client:** Next.js 16 App Router + TypeScript strict + Tailwind CSS v4.
- **Backend API:** Go modular monolith, REST JSON, `net/http` ServeMux.
- **Database:** PostgreSQL 18, migrasi SQL versioned yang dijalankan otomatis saat API start.

Tidak ada service notifikasi eksternal dan tidak ada worker terpisah. Seluruh pengingat berjalan di dalam aplikasi berdasarkan data bookmark dan tugas pengguna.

### Mengapa modular monolith

1. Komunikasi antar-domain (misalnya `bookmarks` memanggil `opportunities`) terjadi langsung lewat Go interface, tanpa overhead HTTP.
2. Operasi multi-tabel dapat memakai transaksi PostgreSQL tanpa distributed transaction.
3. Satu binary Go untuk deployment; tidak perlu orkestrasi tambahan.
4. Refactoring dan testing lokal lebih sederhana untuk ukuran tim saat ini.

## 2. Diagram konteks

```text
[Browser mahasiswa / admin]
          |
          v
[Next.js App Router :3000]
   ├── Server Components  (fetch data)
   ├── Server Actions     (mutasi form)
   └── Route middleware   (proxy.ts: refresh token + guard route)
          |
          | HTTP JSON  /api/v1
          v
[Go API :8080]
   ├── auth            ├── bookmarks        ├── chat (Gemini)
   ├── users           ├── tasks            ├── recommendations
   ├── opportunities   ├── categories       └── admin
   └── middleware: RequestID, SecurityHeaders, LimitBody, Logger, Recover, CORS
          |
          v
[PostgreSQL :5432]
```

## 3. Modul backend

Struktur di `backend/internal/modules/`:

| Modul | Tanggung jawab |
|---|---|
| `auth` | Register, login, refresh token rotation, logout, `me`. Hashing bcrypt, klaim role di JWT. |
| `users` | Profil akademik (prodi, semester, bio), minat kategori, ganti password, manajemen pengguna untuk admin. |
| `opportunities` | Katalog peluang, status kurasi (`draft`/`published`/`archived`), pencarian, filter, sort, pagination, rekomendasi berbasis minat. |
| `categories` | Referensi kategori katalog dan CRUD admin. |
| `bookmarks` | Relasi simpan peluang per pengguna. |
| `tasks` | Tugas produktivitas: status, prioritas, tenggat, tautan ke peluang sumber. |
| `recommendations` | Membungkus hasil pencocokan kategori minat dengan alasan singkat. |
| `chat` | Integrasi Google Gemini untuk Pandu, prompt adaptif, deteksi kategori, sanitasi output. |
| `admin` | Statistik dashboard katalog dan pengguna. |

### Aturan batas domain

- Repository hanya mengakses tabel domainnya sendiri.
- Jika modul A butuh data modul B, inject service B ke service A lewat interface Go.
- HTTP handler hanya mem-parsing request, memvalidasi format, memanggil service, dan menulis response standar `httpx`. Tidak ada query SQL di handler.
- Otorisasi berbasis role ditegakkan di backend melalui middleware `authMW.Protect(roles, handler)`.

## 4. Aliran request

1. Browser meminta halaman Next.js.
2. Server Component atau Server Action memanggil API Go lewat `API_BASE_URL` (server-side, membawa cookie sesi).
3. `proxy.ts` memastikan access token masih valid; jika kedaluwarsa, token diperbarui lewat `POST /auth/refresh` dan cookie ditulis ulang.
4. API Go memvalidasi body, autentikasi, dan otorisasi.
5. Handler memanggil service; service memakai repository `pgx` untuk mengakses PostgreSQL.
6. API mengembalikan JSON `{ data, meta }` dengan status HTTP yang sesuai.

## 5. Alur autentikasi dan sesi

- Login menghasilkan **access token JWT HS256** (default 15 menit) dan **refresh token acak** (default 30 hari).
- Refresh token disimpan di database sebagai hash SHA-256, dirotasi setiap kali dipakai, dan token lama langsung dicabut. Pemakaian ulang ditolak `401`.
- Frontend menyimpan kedua token di cookie **httpOnly, sameSite=lax, secure di production**. Token tidak pernah dibaca JavaScript klien.
- `proxy.ts` melakukan refresh otomatis saat access token kedaluwarsa, lalu redirect agar Server Component membaca cookie baru.
- Route publik: `/`, `/explore`, `/opportunities/*`, `/login`, `/register`.
- Route mahasiswa: `/dashboard`, `/bookmarks`, `/communities`, `/productivity`, `/ai-chat`, `/profile`.
- Route admin: seluruh `/admin/*`. Admin yang membuka route mahasiswa dialihkan ke `/admin`; mahasiswa yang membuka `/admin` dialihkan ke `/dashboard`.

## 6. Middleware HTTP backend

Urutan chain di `cmd/api/main.go`:

1. `RequestID`: ID unik per request, dikembalikan di header `X-Request-Id`.
2. `SecurityHeaders`: CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`.
3. `LimitBody`: batas payload 1 MB.
4. `Logger`: log JSON: method, path, status, durasi, request ID.
5. `Recover`: mencegah panic mematikan proses.
6. `CORS`: hanya origin `FRONTEND_ORIGIN`.

Rate limit per IP diterapkan pada endpoint sensitif:

| Endpoint | Batas |
|---|---|
| `POST /auth/login` | 10 / menit |
| `POST /auth/register` | 5 / menit |
| `POST /chat` | 12 / menit |

`TRUST_PROXY=true` hanya diaktifkan bila backend berada di balik reverse proxy tepercaya, agar pembacaan `X-Forwarded-For` tidak bisa dipalsukan.

## 7. Aliran Pandu AI

1. Klien mengirim maksimal 20 pesan terakhir; total teks dibatasi 12.000 karakter.
2. Service mengambil pesan user terakhir dan mengukur panjangnya.
3. Jika pesan > 80 karakter: ambil profil pengguna dan peluang `published` (maks 10, atau 6 bila kategori terdeteksi).
4. System prompt disusun: persona dasar, aturan jawaban, lalu konteks data. Untuk pesan pendek, konteks tidak disuntikkan.
5. Request dikirim ke `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` dengan API key di header `x-goog-api-key` (bukan query string, agar tidak bocor di log).
6. `maxOutputTokens` bernilai 1024 untuk pesan pendek dan 8192 untuk pertanyaan substantif (token *thinking* Gemini ikut memakan jatah ini, sehingga anggaran dibuat longgar).
7. Respons dibersihkan dari karakter `*` dan spasi berlebih sebelum dikirim ke klien. Jika `finishReason` bernilai `MAX_TOKENS`, jawaban diberi catatan bahwa jawaban terpotong.
8. Batas waktu: 60 detik pada HTTP client Gemini dan 90 detik pada `WriteTimeout` server, agar generasi panjang tidak gagal di tengah jalan.
9. Error kuota Gemini (`429`) dipetakan menjadi `429 AI_QUOTA_EXCEEDED` dengan pesan yang bisa ditampilkan di UI, bukan `500`.
10. Jika `GEMINI_API_KEY` kosong, handler chat tidak didaftarkan sama sekali.

## 8. Keputusan teknis

- REST JSON dipilih agar integrasi dengan Next.js sederhana dan mudah di-debug.
- PostgreSQL dipilih untuk data relasional (user, peluang, bookmark, minat, tugas).
- `pgx` dipakai langsung dengan query parameterized; tidak ada ORM.
- Semua timestamp disimpan `timestamptz` (UTC) dan ditampilkan dalam WIB.
- Migrasi di-embed ke binary (`migrations/embed.go`) dan dijalankan berurutan saat start.
- Pengingat bersifat in-app: diturunkan dari bookmark dan tugas berdeadline, tanpa tabel reminder terpisah.

## 9. Deployment

- Development: `bash dev.sh`, manual, atau `docker compose up --build`.
- Production:
  - Simpan secret (`JWT_SECRET`, `DATABASE_URL`, `GEMINI_API_KEY`) di secret manager.
  - Gunakan HTTPS dan set `APP_ENV=production` agar cookie `secure`.
  - Batasi CORS ke domain frontend (`FRONTEND_ORIGIN`).
  - Sediakan backup PostgreSQL dan retensi log.
  - Endpoint `/healthz` dan `/readyz` dapat dipakai health check platform.
