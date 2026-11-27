# DESIGN.md — Sistem Desain KAMPUSIN

Identitas visual yang **dipakai saat ini**: biru modern di atas slate bersih. Dokumen ini menggantikan referensi gaya lama; seluruh halaman mengikuti token di bawah.

Sumber kebenaran token: `frontend/src/app/globals.css` (`@theme`). Jika dokumen dan kode berbeda, kode yang menang.

---

## 1. Prinsip

1. **Informasi dulu, dekorasi belakangan.** Setiap kartu harus menjawab: ini apa, dari siapa, kapan tenggatnya, apa aksinya.
2. **Satu warna aksi.** Hanya biru brand yang dipakai untuk aksi dan status aktif. Warna lain hanya untuk kategori dan peringatan.
3. **Datar tapi bukan kaku.** Kedalaman dari border tipis, latar slate, dan shadow sangat halus — bukan gradien atau glow.
4. **Bahasa Indonesia lugas.** Tanpa klise marketing, tanpa "unlock potential".
5. **Kepadatan informasi.** Mahasiswa butuh nama penyelenggara, tenggat, dan aksi — bukan hero kosong.

---

## 2. Warna

### Token inti

| Token | Hex | Pemakaian |
|---|---|---|
| `--color-brand` | `#2f5bff` | Tombol utama, link aktif, navigasi aktif, badge fokus |
| `--color-brand-strong` | `#1f43d6` | Hover/active tombol utama |
| `--color-brand-soft` | `#eff6ff` | Latar ikon, highlight ringan, chip |
| `--color-brand-navy` | `#081226` | Sidebar, blok gelap, header chat |
| `--color-brand-navy-light` | `#0d1e3d` | Border/aksen di atas navy |
| `--color-muted` | `#64748b` | Teks sekunder |
| `--color-surface` | `#ffffff` | Kartu, panel |
| `--color-line` | `#e2e8f0` | Garis pemisah, border kartu |
| `--color-danger` | `#b91c1c` | Error, tenggat kritis |
| `--color-danger-soft` | `#fef2f2` | Latar alert error |
| `--color-success` | `#1f43d6` | Status sukses (memakai biru brand) |
| `--color-success-soft` | `#eff6ff` | Latar alert sukses |
| `--color-warning` | `#b45309` | Tenggat mendekat |
| `--color-warning-soft` | `#fffbeb` | Latar peringatan |

### Latar dan teks halaman

- Latar halaman: `#f8fafc` (slate-50).
- Teks utama: `#0f172a` / `neutral-900`.
- Teks sekunder: `neutral-500` / `#64748b`.

### Warna kategori

Badge kategori memakai pasangan latar lembut + teks gelap + border tipis. Titik kategori memakai hue yang sama agar konsisten di katalog, kalender, dan pengingat.

| Kode | Badge | Titik |
|---|---|---|
| `competition` | `bg-blue-50 text-blue-700 border-blue-200` | `bg-blue-600` |
| `scholarship` | `bg-indigo-50 text-indigo-700 border-indigo-200` | `bg-indigo-500` |
| `course` | `bg-sky-50 text-sky-700 border-sky-200` | `bg-sky-500` |
| `internship` | `bg-slate-100 text-slate-700 border-slate-200` | `bg-slate-500` |
| `seminar` | `bg-violet-50 text-violet-700 border-violet-200` | `bg-violet-500` |
| `organization` | `bg-slate-50 text-slate-600 border-slate-200` | `bg-slate-400` |

### Warna status peluang

| Status | Label | Gaya |
|---|---|---|
| `published` | TERBIT | `bg-blue-50 text-blue-700 border-blue-200`, titik `bg-blue-600` |
| `draft` | DRAF | `bg-amber-50 text-amber-700 border-amber-200`, titik `bg-amber-500` |
| `archived` | ARSIP | `bg-slate-100 text-slate-600 border-slate-200`, titik `bg-slate-400` |

---

## 3. Tipografi

| Peran | Font | Bobot | Ukuran |
|---|---|---|---|
| Headline display | Barlow Condensed (`--font-display`) | 700–900 | 36–72px, line-height 0.95–1.0, tracking rapat |
| Judul halaman | Inter | 800 | 24–30px (`text-2xl sm:text-3xl`) |
| Judul seksi | Inter | 700 | 20–24px |
| Judul kartu | Inter | 700 | 16px |
| Body | Inter | 400 | 14–16px, line-height 1.6 |
| Meta / label | Inter | 500–700 | 11–12px, uppercase untuk label teknis |

Aturan:

- Headline memakai `font-display uppercase` untuk landing dan blok gelap.
- Judul halaman dalam area aplikasi memakai Inter, bukan Barlow — agar terbaca di ukuran kecil.
- Label teknis (mis. "KATALOG SAAT INI", "RINGKASAN HARI INI") memakai uppercase 11px dengan tracking lebar.
- Angka statistik besar memakai `font-display` atau Inter 800–900.

---

## 4. Bentuk, jarak, dan elevasi

| Properti | Nilai |
|---|---|
| Radius kartu | `1rem` (16px), kartu besar `1.5rem` (24px) |
| Radius kontrol | `0.625rem` (10px) untuk input/select |
| Radius tombol | full / pill (`rounded-full`) |
| Radius badge | full |
| Grid halaman | `max-w-[1200px]` untuk landing, `max-w-7xl` untuk aplikasi |
| Padding kartu | 16–24px (`p-4` s.d. `p-6`) |
| Jarak antar seksi | 24–40px |

Elevasi:

- Kartu memakai `border border-slate-200/80` + `bg-white`.
- Shadow hanya `shadow-xs` / `shadow-sm`; tidak ada shadow tebal.
- Hover kartu: `hover:-translate-y-0.5` + border brand transparan + `shadow-md` halus.
- Tidak memakai gradien sebagai latar konten. Blok gelap memakai warna solid navy.

---

## 5. Komponen

### Tombol (`ui/button.tsx`)

| Varian | Gaya | Pemakaian |
|---|---|---|
| `primary` | `bg-[#2f5bff] text-white hover:bg-[#1f43d6]` | Aksi utama |
| `secondary` | border slate, latar putih, hover border brand | Aksi sekunder |
| `ghost` | teks slate, hover biru + latar `blue-50/80` | Aksi tersier |
| `destructive` | `bg-red-600` | Hapus permanen |

Ukuran: `sm` (`px-3.5 py-1.5 text-xs`) dan `md` (`px-5 py-2.5 text-sm`). Semua tombol pill dan memiliki state disabled `opacity-50`.

### Badge (`ui/badge.tsx`)

- `CategoryBadge` — uppercase, 11px, bold, tracking lebar, pill.
- `StatusBadge` — selalu menyertakan titik warna + teks; warna bukan satu-satunya penanda.

### Field (`ui/field.tsx`)

- Label 12px di atas kontrol.
- Hint abu-abu di bawah label.
- Error merah 12px dengan `id` yang ditautkan ke input.
- Kontrol memakai radius 10px, border slate, fokus border netral + ring tipis.

### Alert dan empty state (`ui/state.tsx`)

- `info`: border/latar biru.
- `success`: border/latar biru brand-soft.
- `danger`: border/latar merah lembut, `role="alert"`.
- `EmptyState`: kartu border dashed, judul tebal, deskripsi singkat, aksi opsional.

### Kartu peluang (`features/opportunity-card.tsx`)

Struktur baku: badge kategori + indikator tenggat → judul (maks 2 baris) → penyelenggara → lokasi → ringkasan (maks 2 baris) → aksi detail + tombol simpan.

### Navigasi aplikasi

- **Sidebar desktop**: latar `#081226`, lebar 256px, bisa diciutkan ke 76px dengan klik area brand. Item aktif memakai latar biru brand + teks putih + marker putih di kiri.
- **Sidebar mobile**: drawer 288px dengan backdrop gelap, tutup lewat Escape/klik backdrop.
- **Header**: sticky, latar putih transparan + blur, berisi konteks halaman (judul + deskripsi), tombol lonceng, avatar.
- **Landing header**: pill melayang `rounded-full` dengan blur, berisi logo, navigasi, tombol masuk/daftar.

### Chat Pandu (`features/chat-widget.tsx`)

- Header navy dengan avatar/ikon biru dan status.
- Gelembung pengguna berwarna biru brand, teks putih; jawaban asisten putih dengan border.
- Widget melayang 300–330px; halaman penuh memakai lebar maksimal 3xl.
- Chip pertanyaan cepat di atas input.

### Kalender dan pengingat

- Kalender bulanan dengan grid 7 kolom, tanggal hari ini ditandai biru, tanggal dengan tenggat memakai titik kategori.
- Panel tenggat terdekat diurutkan naik; label relatif ("2 hari lagi") diberi warna sesuai tingkat urgensi.
- Popover lonceng memuat dua kelompok: Tugas dan Tenggat peluang, dengan aksi "Tandai semua dibaca".

---

## 6. Pola halaman

| Halaman | Ciri visual |
|---|---|
| Landing `/` | Hero headline Barlow besar, kartu statistik katalog live, grid 4 kartu peluang, blok navy alur kurasi, CTA putih |
| Login/Register | Panel branding di kiri, form bersih di kanan |
| Dashboard | Kartu ringkasan putih, grid 6 ikon kategori, grid kartu rekomendasi |
| Explore | Bar filter (cari, sort, jumlah), chip kategori horizontal, grid 3 kolom, pagination |
| Detail peluang | Judul besar, meta penyelenggara/lokasi/tenggat dalam kartu, deskripsi markdown, CTA daftar |
| Produktivitas | 4 kartu statistik, kalender + panel tenggat berdampingan, breakdown kategori, checklist |
| Profil | Kartu identitas sticky di kiri, form profil dan password di kanan |
| Admin | Tabel padat dengan pencarian, badge status, aksi per baris |

---

## 7. Gerak

- Durasi 150–300ms, easing standar.
- Hover kartu: naik 2px + shadow halus.
- Sidebar: transisi lebar 300ms.
- Drawer mobile: translate 300ms + backdrop fade 200ms.
- Animasi masuk ringan (`animate-in fade-in`) untuk panel dan label sidebar.
- Tidak ada animasi berulang, parallax, atau efek dekoratif.

---

## 8. Do

- Gunakan biru brand hanya untuk aksi, status aktif, dan fokus.
- Pertahankan hierarki: judul halaman → seksi → kartu → meta.
- Tampilkan tenggat dengan teks relatif, bukan hanya tanggal.
- Gunakan ikon Lucide dengan ukuran 14–20px dan `aria-hidden` bila dekoratif.
- Pastikan setiap daftar punya empty state yang menjelaskan langkah berikutnya.
- Pertahankan kontras teks minimal WCAG AA.

## 9. Don't

- Jangan menambah warna aksi baru di luar token brand.
- Jangan memakai gradien ungu/cyan, glassmorphism berlebihan, atau glow.
- Jangan membuat kartu raksasa tanpa informasi.
- Jangan memakai Barlow Condensed untuk paragraf atau label kecil.
- Jangan membedakan status hanya dengan warna.
- Jangan memakai teks marketing klise atau bahasa Inggris campur-campur tanpa alasan.
- Jangan menaruh data contoh tanpa penanda "CONTOH" bila API gagal.
