# DESIGN_SYSTEM.md — Ringkasan Token Desain

Panduan lengkap ada di [`DESIGN.md`](./DESIGN.md). Dokumen ini hanya referensi cepat.

Sumber kebenaran token: `frontend/src/app/globals.css` (`@theme`).

## Warna

| Token | Nilai | Pemakaian |
|---|---|---|
| `--color-brand` | `#2f5bff` | Aksi utama, link aktif, navigasi aktif |
| `--color-brand-strong` | `#1f43d6` | Hover tombol utama |
| `--color-brand-soft` | `#eff6ff` | Latar ikon dan highlight |
| `--color-brand-navy` | `#081226` | Sidebar dan blok gelap |
| `--color-brand-navy-light` | `#0d1e3d` | Aksen di atas navy |
| `--color-muted` | `#64748b` | Teks sekunder |
| `--color-surface` | `#ffffff` | Kartu |
| `--color-line` | `#e2e8f0` | Border dan garis |
| `--color-danger` | `#b91c1c` | Error, tenggat kritis |
| `--color-warning` | `#b45309` | Tenggat mendekat |

Latar halaman `#f8fafc`, teks utama `#0f172a`.

## Tipografi

- Display: **Barlow Condensed** (`--font-display`), uppercase, 700–900, line-height 0.95–1.0.
- Body: **Inter** (`--font-sans`), 400–600, 14–16px.
- Label teknis: uppercase 11px, tracking lebar.

## Bentuk

- Kartu: radius 16px (besar 24px), border `slate-200/80`, shadow `xs`/`sm`.
- Tombol dan badge: pill.
- Input/select: radius 10px.
- Grid landing: maks 1200px. Grid aplikasi: `max-w-7xl`.

## Komponen inti

`ui/button.tsx` · `ui/badge.tsx` · `ui/card.tsx` · `ui/field.tsx` · `ui/state.tsx` · `ui/confirm-dialog.tsx` · `ui/markdown.tsx`

## Aturan singkat

- Satu warna aksi: biru brand.
- Status selalu disertai teks, bukan warna saja.
- Hover kartu: naik 2px + border brand transparan.
- Tidak ada gradien dekoratif, glow, atau glassmorphism berlebihan.
- Data contoh yang tampil saat API gagal wajib ditandai "CONTOH".
