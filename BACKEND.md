# BACKEND.md: Panduan Teknis Go REST API

## 1. Stack

- Go 1.27.
- Router: `net/http` ServeMux dengan method pattern (`GET /api/v1/...`). Tidak memakai framework router tambahan.
- Database: PostgreSQL 18 lewat `github.com/jackc/pgx/v5`.
- Autentikasi: `github.com/golang-jwt/jwt/v5` + bcrypt (`golang.org/x/crypto/bcrypt`).
- Environment: `github.com/joho/godotenv` untuk development.

## 2. Struktur direktori

```text
backend/
├── cmd/api/main.go              # entrypoint: config, DB, migrasi, router, graceful shutdown
├── internal/
│   ├── config/config.go         # pembacaan + validasi environment
│   ├── modules/
│   │   ├── admin/               # statistik dashboard
│   │   ├── auth/                # register, login, refresh, logout
│   │   ├── bookmarks/
│   │   ├── categories/
│   │   ├── chat/                # Pandu + Gemini
│   │   ├── opportunities/
│   │   ├── recommendations/
│   │   ├── tasks/
│   │   └── users/               # profil, minat, password, manajemen user
│   ├── platform/
│   │   ├── database/            # pool pgx + runner migrasi
│   │   └── httpserver/          # auth middleware, CORS, logger, ratelimit, security headers
│   └── shared/
│       ├── authx/               # hash password, issue/verify JWT, hash refresh token
│       └── httpx/               # format response, error domain, decode JSON
└── migrations/                  # 0001_init … 0005_tasks + embed.go
```

## 3. Lapisan module

Pola yang dipakai konsisten:

- `handler.go`: parsing request, validasi format, penulisan response.
- `service.go`: business logic dan validasi domain.
- `repository.go`: query database.
- `model.go` / tipe di service: struktur domain dan DTO.

Aturan:

- Tidak ada query SQL di handler.
- Error domain dipetakan ke status HTTP di `httpx`.
- Setiap operasi database menerima `context.Context` dari request.

## 4. Konvensi HTTP

Success:

```json
{ "data": {}, "meta": {} }
```

Error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request tidak valid",
    "details": [{ "field": "email", "message": "Format email tidak valid" }]
  }
}
```

- `201` saat resource dibuat, `204` untuk operasi tanpa body.
- `400` untuk request/path tidak valid, `401` belum terautentikasi, `403` tanpa izin, `404` tidak ditemukan, `409` konflik (mis. email terdaftar), `429` rate limit, `500` internal.
- Detail internal database dan stack trace tidak pernah dikirim ke klien.
- Pagination memakai `page` + `limit` (limit dinormalisasi 1–50, default 12) dan mengembalikan `meta.total`, `meta.total_pages`.

## 5. Konfigurasi environment

```env
APP_ENV=development
HTTP_ADDR=:8080
DATABASE_URL=postgres://kampusin:kampusin@localhost:5432/kampusin?sslmode=disable
JWT_SECRET=minimal-32-karakter
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=720h
FRONTEND_ORIGIN=http://localhost:3000
TRUST_PROXY=false

# Opsional: jika kosong, fitur Pandu dinonaktifkan
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3-flash-preview
```

Validasi saat start: `DATABASE_URL` wajib, `JWT_SECRET` minimal 32 karakter, dan `REFRESH_TOKEN_TTL` harus lebih besar dari `ACCESS_TOKEN_TTL`.

## 6. Autentikasi dan otorisasi

- Password di-hash bcrypt. Password plaintext tidak pernah disimpan atau dilog.
- Access token JWT HS256 berisi `sub` (user ID), `role`, `iss`, `exp`.
- Refresh token berupa string acak; yang disimpan di database hanya hash SHA-256. Token dirotasi setiap refresh dan token lama dicabut.
- Reset password oleh admin mencabut seluruh sesi pengguna tersebut.
- Middleware `Protect(roles, handler)` menolak request tanpa token valid (`401`) atau role yang tidak sesuai (`403`).
- Admin tidak dapat mengubah role akunnya sendiri, agar akses admin tidak hilang.
- Verifikasi kepemilikan resource dilakukan di service (bookmark, tugas, profil hanya menyentuh data milik pengguna yang login).

## 7. Endpoint yang berjalan

Lihat `API_SPEC.md` untuk daftar lengkap. Ringkasnya: auth, katalog publik, profil, bookmark, tugas, rekomendasi, chat, dan area admin.

## 8. Rate limit dan keamanan

- Login 10/menit, register 5/menit, chat 12/menit per IP.
- Body request dibatasi 1 MB.
- Security header dipasang untuk semua response.
- CORS hanya mengizinkan `FRONTEND_ORIGIN`.
- API key Gemini dikirim lewat header, bukan query string.

## 9. Observability

- Log JSON via `log/slog` ke stdout: waktu, level, pesan, request ID, method, path, status, durasi.
- Password, token, dan API key tidak pernah masuk log.
- `/healthz` dan `/readyz` mengecek koneksi database dan mengembalikan `503` bila gagal.
- Graceful shutdown: server berhenti dengan timeout 10 detik setelah SIGINT/SIGTERM.

## 10. Testing

```bash
gofmt -l .
go vet ./...
go test ./...
```

Test yang tersedia:

| File | Cakupan |
|---|---|
| `internal/shared/authx/authx_test.go` | Hash password, JWT, hash token |
| `internal/shared/httpx/response_test.go` | Format response dan error |
| `internal/platform/httpserver/middleware_test.go` | Auth middleware, rate limit, security header |
| `internal/modules/opportunities/service_test.go` | Normalisasi list, validasi input peluang |
| `internal/modules/tasks/service_test.go` | Validasi tugas, prioritas, status |
| `internal/modules/chat/service_test.go` | Deteksi kategori, anggaran token jawaban |

Test tidak memanggil Gemini sungguhan. Integrasi AI diuji lewat pemisahan fungsi murni (`detectCategory`, `maxTokens`, `sanitizeAiResponse`).

## 11. Aturan penambahan fitur

1. Buat module baru di `internal/modules/<nama>` dengan handler, service, repository.
2. Daftarkan route di `cmd/api/main.go` dengan middleware yang tepat.
3. Tambahkan migrasi baru bernomor urut; jangan mengubah migrasi yang sudah dijalankan.
4. Tambahkan test untuk logika bisnis, bukan hanya handler.
5. Perbarui `API_SPEC.md` bila kontrak berubah.
