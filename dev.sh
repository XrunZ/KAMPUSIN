#!/usr/bin/env bash
# dev.sh — jalankan semua service KAMPUSIN untuk development
# Usage: bash dev.sh   (dari folder mana pun; path diselesaikan relatif ke repo)

set -e

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$REPO_DIR/backend"
FRONTEND_DIR="$REPO_DIR/frontend"
PGDATA="$HOME/.local/share/kampusin-pg"
PGLOG="$HOME/.local/share/kampusin-pg/postgresql.log"
PGSOCKET="$HOME/.local/run/kampusin-pg"
PGPORT=5432

export PATH=$PATH:/home/xrunz/.local/go/bin:/usr/lib/postgresql/18/bin:/usr/lib/postgresql/17/bin

# ── PostgreSQL ────────────────────────────────────────────────
echo "🐘 Memulai PostgreSQL..."
if pg_isready -h localhost -p $PGPORT -q 2>/dev/null; then
  echo "   PostgreSQL sudah berjalan di port $PGPORT"
else
  mkdir -p "$PGSOCKET"
  if [ ! -d "$PGDATA" ]; then
    echo "   Inisialisasi cluster PostgreSQL..."
    initdb -D "$PGDATA" --auth=trust --username=postgres --no-instructions
  fi
  pg_ctl -D "$PGDATA" -l "$PGLOG" -o "-p $PGPORT -k $PGSOCKET" start -w
  sleep 1
  # Buat user & DB jika belum ada
  PGHOST=$PGSOCKET PGPORT=$PGPORT PGUSER=postgres \
    psql -c "CREATE USER kampusin WITH PASSWORD 'kampusin';" 2>/dev/null || true
  PGHOST=$PGSOCKET PGPORT=$PGPORT PGUSER=postgres \
    psql -c "CREATE DATABASE kampusin OWNER kampusin;" 2>/dev/null || true
  echo "   ✅ PostgreSQL siap di port $PGPORT"
fi

# ── Backend Go ───────────────────────────────────────────────
echo "⚙️  Memulai Backend Go di :8080..."
cd "$BACKEND_DIR"
go build -o api ./cmd/api
./api &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"
sleep 2

# ── Frontend Next.js ─────────────────────────────────────────
echo "🌐 Memulai Frontend Next.js di :3000..."
cd "$FRONTEND_DIR"
npm run dev &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

echo ""
echo "╔══════════════════════════════════════╗"
echo "║  KAMPUSIN — DEV SERVER RUNNING        ║"
echo "╠══════════════════════════════════════╣"
echo "║  Frontend  →  http://localhost:3000   ║"
echo "║  Backend   →  http://localhost:8080   ║"
echo "║  Health    →  http://localhost:8080/healthz ║"
echo "╚══════════════════════════════════════╝"
echo ""
echo "Tekan Ctrl+C untuk menghentikan semua service."

# Tangkap sinyal untuk cleanup
cleanup() {
  echo ""
  echo "🛑 Menghentikan service..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
  pg_ctl -D "$PGDATA" stop -m fast 2>/dev/null
  echo "   Semua service dihentikan."
}
trap cleanup INT TERM

wait
