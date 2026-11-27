# DATABASE.md — Model Data PostgreSQL

Skema ini adalah kondisi aktual setelah migrasi `0001`–`0005`. Semua migrasi di-embed ke binary dan dijalankan berurutan saat API start.

## 1. Daftar migrasi

| File | Isi |
|---|---|
| `0001_init.sql` | Tabel inti: users, refresh_tokens, student_profiles, categories, opportunities, bookmarks, user_interests |
| `0002_seed_categories.sql` | Enam kategori awal |
| `0003_seed_opportunities.sql` | 27 peluang contoh untuk demo |
| `0004_seed_demo_users.sql` | Akun demo mahasiswa dan admin + profil mahasiswa |
| `0005_tasks.sql` | Tabel tasks |

Menambah perubahan skema selalu lewat migrasi baru bernomor urut. Jangan mengubah migrasi yang sudah pernah dijalankan.

## 2. `users`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | UUID PK | `gen_random_uuid()` |
| `email` | TEXT NOT NULL | Unik secara case-insensitive lewat index `lower(email)` |
| `password_hash` | TEXT NOT NULL | bcrypt |
| `full_name` | TEXT NOT NULL | |
| `role` | TEXT NOT NULL | `student` \| `admin`, default `student` |
| `created_at`, `updated_at` | TIMESTAMPTZ | default `now()` |

Index: `users_email_lower_key` pada `lower(email)`.

## 3. `refresh_tokens`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | UUID PK | |
| `user_id` | UUID FK → users | `ON DELETE CASCADE` |
| `token_hash` | TEXT NOT NULL UNIQUE | SHA-256 dari token mentah |
| `expires_at` | TIMESTAMPTZ NOT NULL | |
| `revoked_at` | TIMESTAMPTZ NULL | Diisi saat rotasi/logout |
| `created_at` | TIMESTAMPTZ | |

Index: `refresh_tokens_user_idx (user_id)`.

Token mentah tidak pernah disimpan. Rotasi menandai token lama `revoked_at`, sehingga pemakaian ulang ditolak.

## 4. `student_profiles`

| Kolom | Tipe | Catatan |
|---|---|---|
| `user_id` | UUID PK, FK → users | `ON DELETE CASCADE` |
| `study_program` | TEXT NOT NULL | default `''` |
| `semester` | INT NOT NULL | default `0`, `CHECK 0..14` |
| `bio` | TEXT NULL | |
| `created_at`, `updated_at` | TIMESTAMPTZ | |

Satu profil per pengguna.

## 5. `categories`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | UUID PK | |
| `code` | TEXT NOT NULL UNIQUE | kode stabil, mis. `scholarship` |
| `name` | TEXT NOT NULL | nama tampilan |
| `created_at` | TIMESTAMPTZ | |

Data awal:

| code | name |
|---|---|
| `competition` | Lomba |
| `course` | Course |
| `internship` | Magang |
| `organization` | UKM & Organisasi |
| `scholarship` | Beasiswa |
| `seminar` | Seminar & Workshop |

## 6. `opportunities`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | UUID PK | |
| `category_id` | UUID FK → categories | |
| `title` | TEXT NOT NULL | |
| `slug` | TEXT NOT NULL UNIQUE | |
| `summary` | TEXT NOT NULL | default `''` |
| `description` | TEXT NOT NULL | default `''`, markdown dari admin |
| `organizer_name` | TEXT NOT NULL | default `''` |
| `registration_url` | TEXT NULL | |
| `location` | TEXT NULL | |
| `start_at` | TIMESTAMPTZ NULL | jadwal kegiatan |
| `deadline_at` | TIMESTAMPTZ NULL | tenggat pendaftaran |
| `status` | TEXT NOT NULL | `draft` \| `published` \| `archived`, default `draft` |
| `created_by` | UUID FK → users | `ON DELETE SET NULL` |
| `created_at`, `updated_at` | TIMESTAMPTZ | |

Index:

- `opportunities_status_deadline_idx (status, deadline_at)` — katalog publik dan urutan tenggat.
- `opportunities_category_status_idx (category_id, status)` — filter kategori.

Aturan akses data:

- Pengguna non-admin hanya menerima `status = published`, apa pun nilai query yang dikirim.
- Admin dapat meminta `status=all` untuk melihat draf dan arsip.
- Pandu AI hanya menerima peluang `published`.

## 7. `bookmarks`

| Kolom | Tipe | Catatan |
|---|---|---|
| `user_id` | UUID FK → users | `ON DELETE CASCADE` |
| `opportunity_id` | UUID FK → opportunities | `ON DELETE CASCADE` |
| `created_at` | TIMESTAMPTZ | |

Primary key gabungan `(user_id, opportunity_id)`. Index `bookmarks_user_created_idx (user_id, created_at DESC)`.

## 8. `user_interests`

| Kolom | Tipe | Catatan |
|---|---|---|
| `user_id` | UUID FK → users | `ON DELETE CASCADE` |
| `category_id` | UUID FK → categories | `ON DELETE CASCADE` |

Primary key gabungan `(user_id, category_id)`. Dipakai sebagai dasar rekomendasi.

## 9. `tasks`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | UUID PK | |
| `user_id` | UUID FK → users | `ON DELETE CASCADE` |
| `title` | TEXT NOT NULL | |
| `description` | TEXT NULL | |
| `priority` | TEXT NOT NULL | `low` \| `medium` \| `high`, default `medium` |
| `status` | TEXT NOT NULL | `todo` \| `in_progress` \| `done`, default `todo` |
| `due_at` | TIMESTAMPTZ NULL | |
| `source_opportunity_id` | UUID NULL FK → opportunities | `ON DELETE SET NULL` |
| `created_at`, `updated_at` | TIMESTAMPTZ | |

Index:

- `tasks_user_due_idx (user_id, due_at)`.
- `tasks_user_source_key` — unique parsial `(user_id, source_opportunity_id) WHERE source_opportunity_id IS NOT NULL`. Mencegah tugas saran ganda untuk peluang yang sama saat kalender dimuat berulang.

## 10. Relasi ringkas

```text
users 1---1 student_profiles
users 1---N refresh_tokens
users 1---N bookmarks N---1 opportunities
users N---N categories          (via user_interests)
users 1---N tasks
categories 1---N opportunities
opportunities 0---N tasks       (source_opportunity_id, opsional)
users 1---N opportunities       (created_by, opsional)
```

## 11. Waktu dan penghapusan

- Semua timestamp memakai `timestamptz` dan disimpan dalam UTC.
- Tampilan dikonversi ke Asia/Jakarta (WIB) di frontend.
- Peluang memakai soft delete: `DELETE /admin/opportunities/{id}` mengubah status menjadi `archived`.
- Hapus permanen tersedia lewat `DELETE /admin/opportunities/{id}/permanent`; bookmark terkait ikut terhapus karena `ON DELETE CASCADE`.
- Penghapusan akun menghapus profil, bookmark, minat, tugas, dan refresh token terkait.
- Tidak ada tabel `telegram_accounts`, `telegram_link_tokens`, atau `reminders`. Pengingat diturunkan dari bookmark dan tugas berdeadline.
