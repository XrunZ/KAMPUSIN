# KAMPUSIN — Akses Lokal, Kredensial, dan Highlight

Ringkasan cepat untuk demo: URL, akun, fitur unggulan, integrasi AI, dan cara menjalankan sistem.

---

## 1. URL lokal

| Service | URL | Keterangan |
|---|---|---|
| Landing page | http://localhost:3000 | Katalog publik, statistik live, peluang terbaru |
| Eksplorasi | http://localhost:3000/explore | Pencarian, filter, sort, pagination — bisa tanpa akun |
| Detail peluang | http://localhost:3000/opportunities/{id} | Bisa dibuka tanpa login |
| Login | http://localhost:3000/login | Redirect sesuai role setelah masuk |
| Register | http://localhost:3000/register | Pendaftaran mahasiswa |
| Beranda mahasiswa | http://localhost:3000/dashboard | Ringkasan tenggat, tersimpan, rekomendasi |
| Tersimpan | http://localhost:3000/bookmarks | Peluang yang disimpan |
| Komunitas | http://localhost:3000/communities | UKM, himpunan, organisasi |
| Kalender | http://localhost:3000/productivity | Kalender tenggat + checklist tugas |
| Pandu AI | http://localhost:3000/ai-chat | Chat penuh; widget melayang juga tersedia |
| Profil | http://localhost:3000/profile | Data akademik, minat, ganti password |
| Admin | http://localhost:3000/admin | Statistik katalog dan pengguna |
| Admin peluang | http://localhost:3000/admin/opportunities | CRUD, arsip, hapus permanen |
| Admin kategori | http://localhost:3000/admin/categories | CRUD kategori |
| Admin pengguna | http://localhost:3000/admin/users | Role, reset password, hapus akun |
| REST API | http://localhost:8080/api/v1 | Go API |
| Health check | http://localhost:8080/healthz | `{"data":{"status":"ok"}}` |
| PostgreSQL | `localhost:5432` | user/password/db: `kampusin` |

---

## 2. Akun demo

Dibuat oleh migrasi `0004_seed_demo_users.sql` untuk pengujian lokal.

| Peran | Email | Password | Akses |
|---|---|---|---|
| Mahasiswa | `mahasiswa@kampusin.dev` | `Student1234!` | Beranda, eksplorasi, bookmark, kalender, Pandu, profil |
| Admin | `admin@kampusin.dev` | `Admin1234!` | Seluruh `/admin/*`, termasuk CRUD katalog dan pengguna |

Profil mahasiswa demo sudah terisi program studi, semester, dan minat, sehingga halaman rekomendasi langsung menampilkan hasil.

Seed juga mengisi 6 kategori dan 27 peluang contoh. Data ini **bukan** data produksi.

---

## 3. Integrasi AI (Pandu)

- **Model:** Google Gemini via REST `v1beta/models/{model}:generateContent`, default `gemini-3-flash-preview`.
- **Konfigurasi:** `GEMINI_API_KEY` dan `GEMINI_MODEL` di `backend/.env`. API key tidak pernah dikirim ke klien.
- **Prompt adaptif:**
  - Pesan ≤ 80 karakter (sapaan, terima kasih, pertanyaan singkat) dijawab 1–3 kalimat tanpa injeksi data.
  - Pertanyaan substantif mendapat konteks profil (nama, prodi, minat) dan peluang `published` yang relevan.
- **Deteksi kategori:** kata kunci pertanyaan dipetakan ke `scholarship`, `competition`, `internship`, `course`, `organization`, atau `seminar` untuk menyaring konteks.
- **Batas output:** 1024 token untuk pesan pendek, 8192 untuk pertanyaan substantif. Token *thinking* Gemini ikut memakan jatah ini, jadi anggaran dibuat longgar agar jawaban tidak terpotong.
- **Penanganan terpotong:** jika `finishReason` bernilai `MAX_TOKENS`, jawaban diberi catatan agar pengguna tahu dan bisa meminta lanjutan.
- **Batas waktu:** 60 detik ke Gemini, 90 detik pada server. Generasi panjang tidak lagi gagal karena timeout 30 detik.
- **Kuota habis:** Gemini membalas `429` bila kuota harian free tier habis. Backend meneruskannya sebagai `429 AI_QUOTA_EXCEEDED` dengan pesan "Kuota AI sedang habis…" yang tampil di UI.
- **Rate limit:** 12 request/menit per IP.
- **Sanitasi:** karakter `*` dihapus agar jawaban tampil sebagai teks bersih.
- **Dua mode UI:** widget melayang di halaman mahasiswa dan halaman penuh `/ai-chat`.
- Jika `GEMINI_API_KEY` kosong, endpoint chat tidak didaftarkan dan fitur nonaktif.

---

## 4. Highlight UI/UX

1. **Identitas biru modern** — warna aksi `#2f5bff`, sidebar navy `#081226`, latar slate bersih. Satu warna aksi, tanpa gradien dekoratif.
2. **Landing berbasis data nyata** — jumlah peluang aktif, jumlah kategori, dan tenggat terdekat diambil langsung dari API.
3. **Katalog terbuka** — `/explore` dan detail peluang bisa dibaca tanpa akun; login hanya untuk menyimpan.
4. **Sidebar yang bisa diciutkan** — klik area brand untuk menciutkan ke ikon; state disimpan di `localStorage`. Di mobile berubah menjadi drawer.
5. **Kartu peluang padat** — badge kategori, tenggat relatif, penyelenggara, lokasi, ringkasan, aksi simpan.
6. **Kalender tenggat** — kalender bulanan + panel tenggat terdekat + breakdown kategori, semuanya dari bookmark nyata.
7. **Pengingat dalam aplikasi** — lonceng di header memuat tugas dan tenggat bookmark, dengan status sudah dibaca.
8. **Checklist berkas otomatis** — peluang yang tenggatnya minggu ini menghasilkan tugas "Siapkan berkas: …" yang tersimpan di backend (tidak duplikat).
9. **Pandu AI** — jawaban adaptif, chip pertanyaan cepat, riwayat bisa dibersihkan.
10. **Admin** — dashboard statistik, tabel peluang dengan status terbit/draf/arsip, pencarian, serta manajemen pengguna dengan role terkunci untuk akun sendiri.

---

## 5. Menjalankan sistem

### Cara cepat

```bash
cd "<lokasi-repository>/KAMPUSIN"
bash dev.sh
```

Script menyalakan PostgreSQL lokal, build + menjalankan API di `:8080`, lalu `npm run dev` di `:3000`.

### Manual

```bash
# 1. Database
docker compose up -d db

# 2. Backend (migrasi otomatis)
cd backend
cp .env.example .env       # isi JWT_SECRET dan GEMINI_API_KEY
go run ./cmd/api           # :8080

# 3. Frontend
cd ../frontend
cp .env.example .env.local
npm install
npm run dev                # :3000
```

### Docker Compose

```bash
docker compose up --build
```

### Pemeriksaan

```bash
cd backend  && gofmt -l . && go vet ./... && go test ./...
cd frontend && npm run lint && npx tsc --noEmit && npm run build
```

---

## 6. Ringkasan teknologi

- **Frontend:** Next.js 16.4 (App Router, Turbopack), React 19, TypeScript strict, Tailwind CSS v4, lucide-react, react-markdown.
- **Backend:** Go 1.27, `net/http` ServeMux, `pgx/v5`, `golang-jwt/v5`, bcrypt.
- **Database:** PostgreSQL 18, migrasi SQL embedded.
- **AI:** Google Gemini REST API.
- **Arsitektur:** frontend dan backend terpisah; backend modular monolith.
- **Keamanan:** cookie httpOnly, refresh token rotation, bcrypt, rate limit, security header, CORS terbatas.
