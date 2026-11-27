---
name: kampusin-backend
description: Build and maintain the KAMPUSIN Go REST API backend. Use when working on Go handlers, services, repositories, migrations, middleware, or running the backend server.
---

# KAMPUSIN Backend (Go)

## Path

`backend/` di root repository KAMPUSIN.

## Stack

- Go 1.27 (binary di `~/.local/go/bin/go` atau `go` pada PATH)
- `pgx/v5` — driver PostgreSQL
- `golang-jwt/jwt/v5` — JWT auth
- `golang.org/x/crypto` — bcrypt
- stdlib `net/http` ServeMux dengan method pattern — tanpa framework router
- `godotenv` — memuat `.env` saat development

## PostgreSQL (dev)

- Data dir: `~/.local/share/kampusin-pg`, port `5432`
- Start: `pg_ctl -D ~/.local/share/kampusin-pg -l ~/.local/share/kampusin-pg/postgresql.log -o "-p 5432 -k ~/.local/run/kampusin-pg" start -w`
- User/DB/password: `kampusin`
- Env: `DATABASE_URL=postgres://kampusin:kampusin@localhost:5432/kampusin?sslmode=disable`

Cara termudah: `bash dev.sh` dari root repository (menyalakan PostgreSQL, backend, dan frontend).

## Commands

```bash
export PATH=$PATH:$HOME/.local/go/bin
cd backend
go run ./cmd/api          # dev server :8080
go build -o api ./cmd/api # compile
gofmt -l . && go vet ./... && go test ./...
```

## Architecture: modular monolith

- `cmd/api/main.go` — wiring, route, middleware chain, graceful shutdown
- `internal/modules/<name>/` — handler, service, repository per domain
- `internal/platform/` — pool database, middleware HTTP (auth, CORS, logger, ratelimit, security header)
- `internal/shared/` — `authx` (JWT/bcrypt), `httpx` (response dan error helper)
- `migrations/` — migrasi SQL, di-embed dan dijalankan otomatis saat start

## API base: `/api/v1`

Modul: `auth`, `users`, `opportunities`, `categories`, `bookmarks`, `tasks`, `recommendations`, `chat`, `admin`.

## Catatan

- Tidak ada modul notifikasi, Telegram, atau worker. Pengingat in-app diturunkan dari bookmark dan tugas.
- Chat memakai Google Gemini; API key dibaca dari `GEMINI_API_KEY` dan tidak pernah dikirim ke klien.
- Rate limit: login 10/menit, register 5/menit, chat 12/menit per IP.
