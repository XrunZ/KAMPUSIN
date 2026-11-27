# FRONTEND.md: Web Client Next.js dan Tailwind CSS

## 1. Stack

- Next.js 16.4 App Router dengan Turbopack.
- React 19, TypeScript strict.
- Tailwind CSS v4 (token dideklarasikan di `src/app/globals.css` lewat `@theme`).
- `lucide-react` untuk ikon, `clsx` + `tailwind-merge` untuk class helper.
- Font: **Barlow Condensed** (`--font-display`, untuk headline) dan **Inter** (`--font-sans`, untuk teks), dimuat lewat `next/font/google`.
- `react-markdown` hanya untuk deskripsi peluang dari admin (HTML mentah di-escape secara default).

## 2. Prinsip rendering

- Server Components secara default untuk layout dan halaman data.
- `"use client"` hanya pada komponen interaktif: sidebar, header, chat widget, filter, form, tombol konfirmasi, popover pengingat.
- Server Actions (`"use server"`) untuk mutasi: auth, bookmark, tugas, profil, dan seluruh aksi admin.
- Data fetching memakai `Promise.allSettled` ketika memuat beberapa endpoint sekunder, agar satu kegagalan tidak mengosongkan halaman.
- Token tidak pernah disimpan di `NEXT_PUBLIC_*` dan tidak pernah dibaca JavaScript klien.
- Setiap route mendefinisikan `metadata` (title, dan description untuk halaman publik).

## 3. Peta route

| Route | Akses | Isi |
|---|---|---|
| `/` | Publik | Landing: hero, statistik katalog live, 4 kartu peluang terbaru, alur kurasi, CTA. |
| `/explore` | Publik | Pencarian, filter kategori, sort, pagination. Banner "Mode tamu" bila belum login. |
| `/opportunities/[id]` | Publik | Detail peluang + tombol simpan (meminta login bila perlu). |
| `/login` | Publik | Form login; redirect ke `/admin` atau `/dashboard` sesuai role. |
| `/register` | Publik | Form registrasi mahasiswa. |
| `/dashboard` | Mahasiswa | Ringkasan tenggat minggu ini, peluang tersimpan, akses cepat kategori, rekomendasi. |
| `/bookmarks` | Mahasiswa | Daftar peluang tersimpan. |
| `/communities` | Mahasiswa | Peluang kategori `organization`. |
| `/productivity` | Mahasiswa | Statistik tenggat, kalender bulanan, panel tenggat terdekat, breakdown kategori, checklist tugas. |
| `/ai-chat` | Mahasiswa | Halaman penuh Pandu. |
| `/profile` | Mahasiswa | Kartu identitas, form profil + minat, form ganti password. |
| `/admin` | Admin | Statistik katalog dan pengguna. |
| `/admin/opportunities` | Admin | Tabel peluang, pencarian, tambah, edit, arsip, hapus permanen. |
| `/admin/categories` | Admin | Tabel kategori, tambah, edit, hapus. |
| `/admin/users` | Admin | Pencarian pengguna, ubah identitas, ubah role, reset password, hapus akun. |
| `/opportunities` | N/A | Redirect ke `/explore`. |

Route group:

- `(browse)`: header publik untuk `/explore` dan detail peluang.
- `(auth)`: layout login/register.
- `(student)`: `AppShell` + `ChatWidget` melayang.
- `admin`: `AppShell` dengan navigasi admin.

## 4. Struktur direktori

```text
frontend/src/
├── app/
│   ├── page.tsx                 # landing
│   ├── layout.tsx               # font, metadata global
│   ├── proxy.ts                 # middleware: refresh token + guard route
│   ├── actions/                 # Server Actions mahasiswa
│   ├── (auth)/                  # login, register, actions
│   ├── (browse)/                # explore, opportunities/[id]
│   ├── (student)/               # dashboard, bookmarks, communities, productivity, ai-chat, profile
│   └── admin/                   # dashboard, opportunities, categories, users + actions
├── components/
│   ├── ui/                      # button, badge, card, field, state, confirm, markdown
│   ├── layout/                  # app-shell, app-header, sidebar-nav, reminder-popover
│   └── features/                # opportunity-card, bookmark-button, chat-widget,
│                                # deadline-calendar, deadline-reminders, explore-filters,
│                                # opportunity-form, profile-form, change-password-form
└── lib/
    ├── api/                     # client, endpoints, types
    ├── auth/                    # cookies, jwt, session
    └── utils/                   # format, calendar, category-style, cn
```

## 5. Komunikasi API

- Seluruh path endpoint terpusat di `src/lib/api/endpoints.ts`.
- `apiGet` / `apiSend` di `src/lib/api/client.ts` menangani base URL, cookie sesi, parsing error, dan tipe response.
- `API_BASE_URL` dibaca server-side (default `http://localhost:8080/api/v1`). Tidak ada URL API yang di-hardcode di komponen.
- Tipe request/response ada di `src/lib/api/types.ts` dan harus selaras dengan `API_SPEC.md`.

## 6. Sesi dan proteksi route

- `proxy.ts` adalah middleware Next.js:
  - refresh access token otomatis bila kedaluwarsa dan refresh token masih ada;
  - redirect ke `/login?next=...` untuk route privat tanpa sesi;
  - redirect admin dari route mahasiswa ke `/admin`, dan mahasiswa dari `/admin` ke `/dashboard`;
  - redirect pengguna yang sudah login dari `/login` dan `/register`.
- `lib/auth/session.ts` menyediakan `getSession()` dan `requireSession()` untuk Server Components.
- Otorisasi sebenarnya tetap ditegakkan backend; middleware hanya mencegah halaman salah tampil.

## 7. State dan UX

Setiap halaman data menangani:

- **Loading**: `loading.tsx` per route group.
- **Empty**: `EmptyState` dengan aksi lanjutan yang relevan.
- **Error**: `Alert` dengan pesan yang bisa ditindaklanjuti.
- **Success**: feedback setelah Server Action (mis. bookmark berubah, tugas tersimpan).

Aturan kecil yang konsisten di UI:

- Tanggal dan tenggat ditampilkan dalam WIB dengan label relatif: "Hari ini terakhir", "3 hari lagi", "Sudah ditutup".
- Status tidak dibedakan hanya dengan warna; selalu ada teks.
- Form memakai `useActionState` untuk error per field; validasi backend tetap final.

## 8. Sistem desain aktif

Token ada di `src/app/globals.css` (`@theme`), ringkasan lengkap di `DESIGN.md`.

| Token | Nilai | Pemakaian |
|---|---|---|
| `--color-brand` | `#2f5bff` | Tombol utama, link aktif, badge, fokus |
| `--color-brand-strong` | `#1f43d6` | Hover tombol utama |
| `--color-brand-soft` | `#eff6ff` | Latar ikon dan highlight ringan |
| `--color-brand-navy` | `#081226` | Sidebar, blok gelap |
| `--color-brand-navy-light` | `#0d1e3d` | Border/aksen di atas navy |
| `--color-muted` | `#64748b` | Teks sekunder |
| `--color-surface` | `#ffffff` | Kartu |
| `--color-line` | `#e2e8f0` | Garis pemisah |
| `--color-danger` | `#b91c1c` | Error dan tenggat kritis |
| `--color-warning` | `#b45309` | Tenggat mendekat |
| `--radius-card` | `1rem` | Kartu |
| `--radius-control` | `0.625rem` | Input dan tombol kecil |

Latar halaman `#f8fafc`; teks utama `#0f172a`. Headline memakai `font-display` (Barlow Condensed) dengan tracking rapat.

## 9. Pola halaman yang dipakai

- **Landing**: header pill melayang, hero dua kolom (headline + kartu statistik katalog live), grid kartu peluang, blok navy untuk alur kurasi, CTA, footer.
- **Halaman mahasiswa**: `AppShell`: sidebar navy yang bisa diciutkan, header konteks halaman, tombol lonceng pengingat, avatar.
- **Halaman admin**: shell sama dengan navigasi berbeda dan tabel data padat.
- **Kartu peluang**: badge kategori berwarna titik, tenggat, penyelenggara, lokasi, ringkasan, aksi detail dan simpan.

## 10. Pandu AI di UI

- Dua mode: widget melayang (300–330px, tinggi 440px) di halaman mahasiswa, dan halaman penuh `/ai-chat`.
- Riwayat disimpan di state klien, maksimal 20 pesan terakhir dikirim ke API.
- Sapaan awal: "Halo, saya Pandu dari KAMPUSIN. Mau cari info lomba, beasiswa, pelatihan, atau magang?"
- Ada chip pertanyaan cepat; riwayat bisa dibersihkan.
- Karena backend menjawab singkat untuk pesan pendek, UI tidak memaksa jawaban panjang.

## 11. Aksesibilitas dan responsivitas

- Mobile-first; sidebar berubah menjadi drawer dengan backdrop, tutup lewat Escape atau klik backdrop.
- Semantic HTML (`header`, `nav`, `main`, `section`, `article`), `aria-label` pada tombol ikon, `aria-current` pada navigasi aktif.
- Semua input punya label; error ditautkan ke field.
- Kontras teks memenuhi WCAG AA pada pasangan warna yang dipakai.
- Fokus keyboard terlihat pada tombol, link, dan input.
