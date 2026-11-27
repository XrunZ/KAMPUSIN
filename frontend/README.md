# KAMPUSIN: Web Client (Frontend)

Web client KAMPUSIN dibangun menggunakan Next.js 16 App Router, React 19, TypeScript strict mode, dan Tailwind CSS v4.

## Menjalankan Server Lokal

```bash
cp .env.example .env.local   # Konfigurasi API_BASE_URL=http://localhost:8080/api/v1
npm install
npm run dev                  # Akses antarmuka di http://localhost:3000
```

Pastikan backend Go dan database PostgreSQL sudah aktif lebih dulu. Dari root repository, gunakan `bash dev.sh` untuk menyalakan database, backend, dan frontend secara bersamaan.

## Daftar Perintah

```bash
npm run dev      # Mode development dengan Turbopack
npm run build    # Produksi build dan optimasi aset
npm run start    # Menjalankan server hasil build produksi
npm run lint     # Pemeriksaan gaya kode ESLint
npx tsc --noEmit # Pemeriksaan tipe data TypeScript
```

## Struktur Direktori

```text
src/
├── app/
│   ├── page.tsx            # Halaman landing publik
│   ├── (auth)/             # Halaman login dan registrasi
│   ├── (browse)/           # Katalog eksplorasi dan halaman detail peluang
│   ├── (student)/          # Dashboard, bookmark, komunitas, produktivitas, chat AI, profil
│   ├── admin/              # Dashboard statistik, kurasi peluang, kategori, pengguna
│   ├── actions/            # Server Actions mutasi data
│   └── proxy.ts            # Middleware proteksi route dan rotasi refresh token otomatis
├── components/
│   ├── ui/                 # Komponen dasar: button, badge, card, field, alert, dialog
│   ├── layout/             # Shell aplikasi, header, navigasi samping, popover pengingat
│   └── features/           # Kartu peluang, widget chat, kalender, checklist, filter
└── lib/
    ├── api/                # HTTP client, daftar endpoint, tipe data kontrak
    ├── auth/               # Penanganan cookie, verifikasi JWT, helper sesi
    └── utils/              # Pemformat tanggal WIB, kalkulasi kalender, styling helper
```

## Prinsip Implementasi

- **Server Components Secara Default**: Komponen data fetching dan layout dirender di server. Direktif `"use client"` hanya disematkan pada komponen leaf yang membutuhkan interaktivitas pengguna atau event handler.
- **Server Actions untuk Mutasi**: Pengiriman form dan manipulasi data menggunakan Server Actions (`"use server"`).
- **Sentralisasi Endpoint**: Seluruh URL komunikasi backend didefinisikan secara terpusat di `src/lib/api/endpoints.ts`.
- **Keamanan Cookie Sesi**: Token akses dan refresh token dikelola via cookie `httpOnly`, tidak terekspos ke JavaScript sisi klien.
- **Konsistensi Desain**: Seluruh token warna, tipografi, dan radius mengikuti deklarasi di `src/app/globals.css` dan panduan di `../DESIGN.md`.
