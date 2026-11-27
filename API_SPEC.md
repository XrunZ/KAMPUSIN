# API_SPEC.md: Kontrak REST API

Base path: `/api/v1`. Kontrak di bawah adalah endpoint yang **benar-benar berjalan** di `backend/cmd/api/main.go`.

## 1. Format umum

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

- List memakai `page` + `limit` (limit dinormalisasi 1–50, default 12).
- `meta` pada list: `{ page, limit, total, total_pages }`.
- Semua response menyertakan header `X-Request-Id`.

## 2. Autentikasi

| Method | Endpoint | Auth | Body |
|---|---|---|---|
| POST | `/auth/register` | Publik | `{ email, password, full_name }` |
| POST | `/auth/login` | Publik | `{ email, password }` |
| POST | `/auth/refresh` | Publik + refresh token valid | `{ refresh_token }` |
| POST | `/auth/logout` | Publik + refresh token di body | `{ refresh_token }` → `204` |
| GET | `/auth/me` | Bearer | N/A |

Aturan validasi:

- `email` harus format email valid.
- `password` minimal 8 karakter.
- `full_name` minimal 3 karakter.

Response login/refresh:

```json
{
  "data": {
    "user": { "id": "...", "email": "...", "full_name": "...", "role": "student", "created_at": "..." },
    "tokens": {
      "access_token": "...",
      "refresh_token": "...",
      "token_type": "Bearer",
      "expires_in": 900
    }
  }
}
```

Catatan implementasi:

- Access token JWT HS256, default 15 menit.
- Refresh token acak 30 hari, disimpan sebagai hash SHA-256, dirotasi setiap dipakai. Token lama dicabut sehingga pemakaian ulang ditolak `401`.
- Frontend menyimpan token di cookie httpOnly; token tidak pernah dikirim ke JavaScript klien.
- Rate limit: register 5/menit, login 10/menit per IP.

## 3. Katalog publik

| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| GET | `/categories` | Publik | Daftar kategori |
| GET | `/categories/{id}` | Publik | Detail kategori |
| GET | `/opportunities` | Opsional | Daftar, pencarian, filter, sort, pagination |
| GET | `/opportunities/{id}` | Opsional | Detail peluang |

Query `GET /opportunities`:

| Parameter | Nilai | Default |
|---|---|---|
| `q` | kata kunci judul/ringkasan/penyelenggara | Kosong |
| `category` | kode kategori, mis. `scholarship` | semua |
| `sort` | `newest` \| `deadline_asc` | `newest` |
| `page` | integer ≥ 1 | 1 |
| `limit` | 1–50 | 12 |
| `status` | `all` hanya berlaku untuk admin | `published` |

Aturan status:

- Pengguna biasa selalu menerima `published`, apa pun nilai `status`.
- Admin dengan `status=all` menerima draf, terbit, dan arsip (dipakai halaman `/admin/opportunities`).
- `bookmarked` pada objek peluang menandakan apakah pengguna yang login sudah menyimpannya.

Contoh objek peluang:

```json
{
  "id": "uuid",
  "category_id": "uuid",
  "category_code": "scholarship",
  "category_name": "Beasiswa",
  "title": "Beasiswa Prestasi Nusantara 2026",
  "slug": "beasiswa-prestasi-nusantara-2026",
  "summary": "Bantuan biaya kuliah untuk mahasiswa aktif semester 2-6.",
  "description": "Persyaratan dan alur pendaftaran...",
  "organizer_name": "Yayasan Nusantara",
  "registration_url": "https://...",
  "location": "Daring",
  "start_at": null,
  "deadline_at": "2026-12-12T16:59:00Z",
  "status": "published",
  "created_by": "uuid",
  "created_at": "...",
  "updated_at": "...",
  "bookmarked": false
}
```

## 4. Profil dan rekomendasi

| Method | Endpoint | Auth | Body |
|---|---|---|---|
| GET | `/profile` | Bearer | N/A |
| PATCH | `/profile` | Bearer | `{ full_name, study_program, semester, bio, interests }` |
| PUT | `/profile/interests` | Bearer | `{ interests: ["competition", "scholarship"] }` |
| POST | `/profile/password` | Bearer | `{ old_password, new_password }` |
| GET | `/recommendations` | Bearer | N/A |

Validasi profil: `full_name` minimal 3 karakter, `semester` 0–14, `interests` di-dedupe dan harus kode kategori yang ada.

Response rekomendasi:

```json
{
  "data": [
    {
      "opportunity": { "...": "objek peluang" },
      "reason": "Sesuai minat Anda pada kategori Beasiswa"
    }
  ]
}
```

Rekomendasi hanya memakai pencocokan kategori minat. Tidak ada model AI dan tidak ada klaim semantik.

## 5. Bookmark

| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| GET | `/bookmarks` | Bearer | Peluang yang disimpan pengguna |
| POST | `/bookmarks/{opportunityId}` | Bearer | Simpan peluang |
| DELETE | `/bookmarks/{opportunityId}` | Bearer | Hapus bookmark |

`POST` bersifat idempoten: menyimpan peluang yang sudah tersimpan tidak menghasilkan duplikat. Bookmark hanya menyentuh data milik pengguna yang login.

## 6. Tugas (produktivitas)

| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| GET | `/tasks` | Bearer | Daftar tugas milik pengguna |
| POST | `/tasks` | Bearer | Buat tugas |
| GET | `/tasks/{id}` | Bearer | Detail tugas |
| PATCH | `/tasks/{id}` | Bearer | Ubah sebagian field |
| DELETE | `/tasks/{id}` | Bearer | Hapus tugas |

Body create:

```json
{
  "title": "Siapkan berkas: Beasiswa Prestasi Nusantara",
  "description": null,
  "priority": "medium",
  "status": "todo",
  "due_at": "2026-12-10T16:59:00Z",
  "source_opportunity_id": "uuid"
}
```

Aturan:

- `title` wajib, maksimal 200 karakter.
- `priority`: `low` \| `medium` \| `high` (default `medium`).
- `status`: `todo` \| `in_progress` \| `done` (default `todo`).
- `due_at` boleh `null`; PATCH dengan `due_at: null` menghapus tenggat.
- `source_opportunity_id` opsional. Unique parsial mencegah lebih dari satu tugas saran per peluang per pengguna.

## 7. AI Chat (Pandu)

| Method | Endpoint | Auth | Rate limit |
|---|---|---|---|
| POST | `/chat` | Bearer | 12 / menit per IP |

Request:

```json
{
  "messages": [
    { "role": "user", "content": "Ada beasiswa untuk mahasiswa semester 4?" }
  ]
}
```

Response:

```json
{ "data": { "reply": "Teks jawaban Pandu." } }
```

Perilaku:

- Maksimal 20 pesan terakhir diproses; total teks dibatasi 12.000 karakter.
- Hanya `role` `user` dan `assistant` yang diterima.
- Pesan ≤ 80 karakter dijawab singkat tanpa injeksi data.
- Pertanyaan substantif mendapat konteks profil dan peluang `published` (maks 10; 6 bila kategori terdeteksi).
- `maxOutputTokens`: 1024 untuk pesan pendek, 8192 untuk pertanyaan substantif (token thinking Gemini ikut dihitung).
- Karakter `*` dibersihkan dari jawaban. Bila `finishReason` = `MAX_TOKENS`, jawaban diberi catatan bahwa jawaban terpotong.
- Endpoint tidak terdaftar bila `GEMINI_API_KEY` kosong.
- Batas waktu: 60 detik ke Gemini, 90 detik pada `WriteTimeout` server.
- Bila kuota Gemini habis, response `429` dengan `code: "AI_QUOTA_EXCEEDED"` dan pesan yang bisa langsung ditampilkan ke pengguna.

## 8. Admin

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/admin/dashboard` | Statistik katalog |
| POST | `/admin/opportunities` | Buat peluang |
| PATCH | `/admin/opportunities/{id}` | Ubah peluang |
| DELETE | `/admin/opportunities/{id}` | Arsipkan (soft delete) |
| DELETE | `/admin/opportunities/{id}/permanent` | Hapus permanen |
| GET | `/admin/users` | Daftar pengguna |
| GET | `/admin/users/{id}` | Detail pengguna |
| PATCH | `/admin/users/{id}` | Ubah nama dan email |
| PATCH | `/admin/users/{id}/role` | Ubah role |
| POST | `/admin/users/{id}/password` | Reset password |
| DELETE | `/admin/users/{id}` | Hapus akun |
| POST | `/admin/categories` | Buat kategori |
| PATCH | `/admin/categories/{id}` | Ubah kategori |
| DELETE | `/admin/categories/{id}` | Hapus kategori |

Semua endpoint admin memerlukan role `admin`.

Response `/admin/dashboard`:

```json
{
  "data": {
    "total_opportunities": 27,
    "published": 25,
    "draft": 1,
    "archived": 1,
    "users": 2,
    "bookmarks": 3,
    "upcoming_deadlines": 4
  }
}
```

Body peluang (create/update):

```json
{
  "category": "competition",
  "title": "Hackathon Kampus 2026",
  "summary": "Satu kalimat ringkas.",
  "description": "Persyaratan, agenda, informasi penting.",
  "organizer_name": "BEM Fakultas",
  "registration_url": "https://...",
  "location": "Auditorium Kampus A",
  "start_at": "2026-12-01T09:00:00+07:00",
  "deadline_at": "2026-11-28T23:59:00+07:00",
  "status": "published"
}
```

Aturan admin:

- `status` peluang: `draft` \| `published` \| `archived`.
- `category` memakai kode kategori, bukan UUID.
- Hapus permanen tersedia untuk peluang berstatus `archived`; bookmark terkait ikut terhapus.
- Admin tidak dapat mengubah role akunnya sendiri.
- Reset password mencabut seluruh sesi pengguna tersebut.

Body kategori: `{ "code": "webinar", "name": "Webinar" }`. `code` unik dan disimpan lowercase.

## 9. Operasional

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/healthz` | Cek koneksi database; `200` atau `503` |
| GET | `/readyz` | Sama dengan `/healthz` |

Response sehat: `{ "data": { "status": "ok" } }`.

## 10. Status code

| Kode | Arti |
|---|---|
| 200 | Berhasil |
| 201 | Resource dibuat |
| 204 | Berhasil tanpa body |
| 400 | Request/path tidak valid |
| 401 | Belum terautentikasi atau token kedaluwarsa |
| 403 | Role tidak berwenang |
| 404 | Resource tidak ditemukan |
| 409 | Konflik, mis. email sudah terdaftar |
| 422 | Validasi domain gagal |
| 429 | Rate limit terlampaui |
| 500 | Kesalahan internal |

Detail internal tidak pernah dikirim ke klien.

## 11. Yang tidak ada di API

Tidak ada endpoint notifikasi, Telegram, reminder, maupun worker. Pengingat di aplikasi diturunkan dari `GET /bookmarks` dan `GET /tasks` di sisi frontend.
