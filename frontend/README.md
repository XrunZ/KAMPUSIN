# KAMPUSIN — Frontend

Web client KAMPUSIN: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4.

## Menjalankan

```bash
cp .env.example .env.local   # API_BASE_URL=http://localhost:8080/api/v1
npm install
npm run dev                  # http://localhost:3000
```

Backend Go dan PostgreSQL harus berjalan lebih dulu. Dari root repository gunakan `bash dev.sh` untuk menyalakan semuanya.

## Perintah

```bash
npm run dev      # development (Turbopack)
npm run build    # build produksi
npm run start    # jalankan hasil build
npm run lint     # ESLint
npx tsc --noEmit # typecheck
```

## Struktur

```text
src/
├── app/
│   ├── page.tsx            # landing publik
│   ├── (auth)/             # login, register
│   ├── (browse)/           # explore, detail peluang
│   ├── (student)/          # dashboard, bookmarks, communities,
│   │                       # productivity, ai-chat, profile
│   ├── admin/              # dashboard, opportunities, categories, users
│   ├── actions/            # Server Actions mahasiswa
│   └── proxy.ts            # middleware: refresh token + guard route
├── components/
│   ├── ui/                 # button, badge, card, field, state, confirm, markdown
│   ├── layout/             # app-shell, app-header, sidebar-nav, reminder-popover
│   └── features/           # kartu peluang, chat, kalender, form, filter
└── lib/
    ├── api/                # client, endpoints, types
    ├── auth/               # cookies, jwt, session
    └── utils/              # format tanggal, kalender, warna kategori, cn
```

## Konvensi

- Server Components secara default; `"use client"` hanya untuk komponen interaktif.
- Mutasi data lewat Server Actions, bukan fetch dari komponen klien.
- Semua path API ada di `src/lib/api/endpoints.ts`.
- Token sesi disimpan di cookie httpOnly dan tidak pernah dibaca JavaScript klien.
- Setiap route mendefinisikan `metadata`.
- Token desain ada di `src/app/globals.css`; panduan lengkap di `../DESIGN.md`.
