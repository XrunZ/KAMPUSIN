# ROADMAP.md: Status dan Rencana Pengembangan

Status per November 2026. Centang berarti fitur sudah berjalan di aplikasi, bukan sekadar direncanakan.

## Phase 0: Fondasi

- [x] Repository frontend dan backend terpisah.
- [x] Next.js App Router + TypeScript strict + Tailwind CSS v4.
- [x] Go API + konfigurasi environment.
- [x] PostgreSQL + migrasi versioned otomatis.
- [x] Format response dan error API.
- [x] README, dokumentasi teknis, dan perintah pemeriksaan.

## Week 1: Spesifikasi

- [x] Kebutuhan mahasiswa dan admin.
- [x] Role dan autentikasi (`student`, `admin`).
- [x] Kategori dan field peluang.
- [x] User flow dan acceptance criteria.
- [x] Prioritas MVP.

## Week 2: UI/UX dan Fondasi Antarmuka

- [x] Design token Tailwind (`globals.css`).
- [x] Layout aplikasi: sidebar, header, drawer mobile.
- [x] Komponen dasar: button, badge, card, field, state, confirm.
- [x] Halaman login dan register.
- [x] Loading, empty, dan error state.

## Week 3: Discovery Inti

- [x] CRUD peluang di backend (admin).
- [x] Daftar dan detail peluang.
- [x] Pencarian, filter kategori, sort, pagination.
- [x] Integrasi frontend dengan API nyata.
- [x] Bookmark peluang.

## Week 4: Admin dan Rekomendasi

- [x] Dashboard admin dengan statistik katalog.
- [x] CRUD peluang dan kategori.
- [x] Otorisasi admin di backend dan frontend.
- [x] Profil, minat, dan ganti password.
- [x] Rekomendasi berbasis kategori minat + alasan.

## Week 5: Pengujian dan Demo

- [x] Uji alur mahasiswa.
- [x] Uji alur admin dan otorisasi.
- [x] Perbaikan bug dan UX.
- [x] Seed data demo yang ditandai jelas.
- [x] Dokumentasi setup dan demo.
- [x] Akun demo mahasiswa dan admin.

## Iterasi setelah MVP

- [x] Tugas dan kalender produktivitas.
- [x] Pengingat dalam aplikasi (lonceng, tenggat bookmark, tugas).
- [x] Checklist tugas otomatis dari peluang yang tenggatnya minggu ini.
- [x] Chatbot **Pandu** berbasis Gemini dengan prompt adaptif.
- [x] Konteks profil dan katalog pada jawaban Pandu, dibatasi peluang `published`.
- [x] Rate limit chat 12 request/menit.
- [x] Halaman komunitas dan organisasi.
- [x] Perbaikan batas panjang jawaban Pandu agar tidak terpotong.

## Tidak termasuk scope

- **Integrasi dan pengingat Telegram**: dibatalkan. Aplikasi tidak memakai bot atau worker notifikasi.
- **Role `organizer`** dan pengajuan peluang mandiri oleh organisasi.
- **Pencarian tim lomba.**
- **Scholarship explorer** dengan filter IPK/semester/prodi.
- **Learning path.**
- **Rekomendasi semantik** berbasis embedding.

## Kandidat berikutnya

Belum diputuskan; perlu validasi kebutuhan lebih dulu.

- Pengajuan peluang dari organisasi dengan alur persetujuan admin.
- Filter lanjutan pada katalog (rentang tenggat, lokasi, tingkat lomba).
- Ekspor kalender (`.ics`) untuk peluang tersimpan.
- Notifikasi email opsional.
- Evaluasi kualitas jawaban Pandu (log pertanyaan tanpa data pribadi, pengukuran kepuasan).

## Definition of Done

Fitur dianggap selesai jika:

- Acceptance criteria terpenuhi.
- Frontend terhubung ke API nyata, bukan data palsu.
- Backend melakukan validasi dan otorisasi.
- Migrasi tersedia bila skema berubah.
- Loading, empty, error, dan success state tersedia.
- `gofmt`, `go vet`, `go test ./...`, `npm run lint`, `npx tsc --noEmit`, dan `npm run build` lulus.
- Dokumentasi diperbarui bila kontrak atau perilaku berubah.
