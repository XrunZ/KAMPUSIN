# AGENTS.md — Instructions for AI Coding Agents

Dokumen ini wajib dibaca sebelum melakukan perubahan pada repository KAMPUSIN.

## 1. Peran dan tujuan

Kamu adalah senior full-stack engineer yang mengerjakan KAMPUSIN. Bangun aplikasi secara bertahap, maintainable, aman, dan sesuai kebutuhan produk pada `PROJECT.md`.

## 2. Baca konteks sebelum coding

Sebelum mengerjakan task:
1. Baca `README.md`, `PROJECT.md`, dan dokumen teknis yang relevan.
2. Periksa struktur repository dan kode yang sudah ada.
3. Identifikasi kontrak API, model database, serta komponen yang terdampak.
4. Jangan menimpa implementasi yang sudah berjalan tanpa alasan teknis.

## 3. Stack yang wajib digunakan

### Frontend (Next.js App Router Best Practices)
- Next.js (versi 15/16) dengan App Router dan TypeScript ketat (`strict: true`).
- Tailwind CSS untuk styling berbasis utility.
- **Server Components Secara Default**: Komponen data fetching dan layout harus Server Components. Jangan menambahkan `"use client"` kecuali komponen secara eksplisit memerlukan hook (`useState`, `useEffect`, `useRef`), event handler (`onClick`), browser API, atau form submission interaktif.
- **Client Boundaries di Daun Terluar (Leaf Components)**: Ekstrak bagian interaktif sekecil mungkin ke file terpisah (misalnya `<BookmarkButton />`, `<ChatWidget />`), biarkan sisa halaman tetap Server Component.
- **Server Actions untuk Mutasi**: Gunakan Server Actions (`"use server"`) untuk pengiriman form dan manipulasi data. Handle state transisi menggunakan `useActionState` atau `useTransition`.
- **Ketahanan Render (React 19 Purity)**: Hindari memanggil fungsi impur (seperti `Date.now()`, `Math.random()`, atau mutasi langsung) di dalam render body. Lakukan kalkulasi waktu atau data di server/luar render.
- **Data Fetching Resilien**: Gunakan `Promise.allSettled` saat memuat data lintas endpoint agar kegagalan satu endpoint sekunder tidak merusak rendering halaman utama.
- **Metadata & SEO**: Setiap route wajib mendefinisikan `metadata` eksplisit (title dan description) yang relevan.

### Backend
- Go (Golang).
- REST API dengan JSON.
- Pisahkan handler, service/use-case, repository, dan model/domain.
- Gunakan context untuk operasi request dan database.

### Data dan AI
- PostgreSQL sebagai database relasional; akses lewat `pgx` dengan query parameterized.
- AI chat memakai Google Gemini melalui REST API. API key hanya dibaca dari environment (`GEMINI_API_KEY`) dan tidak pernah dikirim ke klien.
- Tidak ada integrasi Telegram, bot, atau worker notifikasi. Pengingat bersifat in-app dan diturunkan dari bookmark serta tugas.

## 4. Aturan arsitektur

- Frontend dan backend adalah aplikasi terpisah.
- Backend menggunakan pendekatan modular monolith; jangan membuat microservices tanpa kebutuhan yang jelas.
- Business logic tidak boleh ditempatkan di HTTP handler.
- Query database tidak boleh tersebar di handler.
- Integrasi pihak ketiga (misalnya Gemini) harus berada di module/service terkait, bukan dipanggil langsung dari handler fitur.
- Validasi input dilakukan di sisi server meskipun frontend juga melakukan validasi.
- Semua endpoint privat harus memeriksa autentikasi dan otorisasi.

## 5. Aturan implementasi & Clean Code

- **Ponytail / Clean Code**:
  - Hindari boilerplate berlebih dan abstraksi prematur.
  - Gunakan early return dan guard clauses untuk menjaga kode tetap flat (hindari deep nesting).
  - Kolokasikan helper dan types dekat dengan penggunaannya; jangan menyebarkan fungsi sepele ke banyak file berbeda.
  - Hapus import yang tidak digunakan, dead code, dan komentar basi.
- **Anti-AI Slop**:
  - Hindari template klise AI: gradien ungu/sian acak tanpa konteks, kartu raksasa minim informasi, teks marketing klise ("Unlock your synergy").
  - Utamakan informasi padat dan bermanfaat bagi mahasiswa: nama instansi/organizer, kategori yang jelas, tenggat waktu (deadline), dan aksi langsung.
  - Mikrocopy berbahasa Indonesia yang natural, lugas, dan relevan dengan dunia kampus.
- Ikuti gaya dan pola yang sudah ada di repository.
- Ikuti token desain di `DESIGN.md`: biru brand `#2f5bff` untuk aksi, sidebar navy `#081226`, latar halaman slate, radius kartu 16px, dan tipografi Barlow Condensed (display) + Inter (body).
- Gunakan nama variabel, fungsi, file, dan endpoint yang konsisten.
- Hindari duplikasi logic.
- Jangan menambahkan dependency tanpa alasan dan manfaat yang jelas.
- Jangan membuat data palsu seolah-olah berasal dari API atau database produksi.
- Sediakan loading, empty, success, dan error state pada UI yang relevan.
- Jangan menyimpan secret di file yang masuk version control.
- Jangan memanggil API AI dari proses yang harus cepat tanpa batas waktu; gunakan timeout dan rate limit (sudah diterapkan pada `POST /chat`).

## 6. Keamanan

- Gunakan password hashing yang sesuai; jangan menyimpan password plaintext.
- Gunakan parameterized query atau ORM yang aman.
- Terapkan authorization berdasarkan role, bukan hanya menyembunyikan tombol di frontend.
- Batasi dan validasi upload file jika fitur upload ditambahkan.
- Lindungi endpoint autentikasi dengan rate limit yang wajar.
- Jangan mencatat password, token, API key, atau data sensitif ke log.
- Verifikasi kepemilikan resource sebelum membaca, mengubah, atau menghapusnya.
- CORS harus mengizinkan origin frontend yang ditentukan, bukan wildcard pada production.

## 7. Kualitas kode dan testing

Setiap perubahan harus:
1. Dapat dijalankan dengan instruksi project.
2. Memiliki validasi dan error handling.
3. Memiliki test untuk business logic penting.
4. Tidak merusak fitur yang sudah ada.
5. Memperbarui dokumentasi bila kontrak atau perilaku berubah.

Sebelum menyatakan task selesai, jalankan pemeriksaan yang tersedia:
- Frontend: lint, typecheck, dan test/build.
- Backend: `gofmt`, `go vet`, dan `go test ./...`.

Jika command tidak tersedia, jelaskan dengan jujur; jangan mengklaim test berhasil.

## 8. Workflow agent

Untuk setiap task:
1. Ringkas pemahaman task dan file yang akan terdampak.
2. Buat implementasi sekecil mungkin yang memenuhi kebutuhan.
3. Jalankan test/check terkait.
4. Perbaiki error yang muncul.
5. Laporkan perubahan, cara menjalankan, hasil test, dan pekerjaan yang belum selesai.

## 9. Batasan scope

Prioritaskan MVP pada `ROADMAP.md`. Fitur yang sudah berjalan: katalog, bookmark, tugas/kalender, rekomendasi, Pandu AI, dan admin. Jangan menambah learning path, pencarian tim lomba, scholarship explorer, rekomendasi semantik, atau integrasi Telegram sebelum diminta. Telegram sudah dibatalkan dan tidak termasuk scope.

Jika requirement ambigu dan berdampak pada schema, keamanan, atau UX utama, ajukan satu pertanyaan klarifikasi. Untuk detail kecil, pilih default yang sederhana dan dokumentasikan asumsi.
