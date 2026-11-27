---
name: kampusin-web
description: Build the KAMPUSIN student platform web frontend using Next.js, TypeScript and Tailwind CSS. Use when working on KAMPUSIN pages, components, API integration, design system, or project structure.
---

# KAMPUSIN Web Skill

KAMPUSIN adalah portal peluang dan produktivitas mahasiswa: lomba, beasiswa, course, magang, seminar, dan komunitas kampus, lengkap dengan pencatat tenggat.

## Stack

- Next.js 16 App Router + TypeScript strict
- React 19, Tailwind CSS v4 (token di `src/app/globals.css`)
- clsx + tailwind-merge (`cn` utility)
- lucide-react (ikon), react-markdown (deskripsi peluang)
- Backend: Go REST API, diakses server-side lewat `API_BASE_URL`

## Project path

`frontend/` di root repository KAMPUSIN.

## Design tokens

- Brand: `#2f5bff` (aksi utama), hover `#1f43d6`, soft `#eff6ff`
- Navy: `#081226` (sidebar, blok gelap), light `#0d1e3d`
- Teks sekunder: `#64748b`, garis: `#e2e8f0`, latar halaman: `#f8fafc`
- Danger `#b91c1c`, warning `#b45309`
- Radius kartu `1rem`, kontrol `0.625rem`
- Font: Barlow Condensed (display) + Inter (body)

## Routes

- `/` — landing publik dengan statistik katalog live
- `/login`, `/register` — auth
- `/explore` — katalog + pencarian, filter, sort, pagination (publik)
- `/opportunities/[id]` — detail peluang (publik)
- `/dashboard` — beranda mahasiswa
- `/bookmarks` — peluang tersimpan
- `/communities` — UKM dan organisasi
- `/productivity` — kalender tenggat, pengingat, checklist tugas
- `/ai-chat` — Pandu AI
- `/profile` — profil, minat, ganti password
- `/admin` — ringkasan admin
- `/admin/opportunities` — CRUD, arsip, hapus permanen
- `/admin/categories` — CRUD kategori
- `/admin/users` — manajemen pengguna dan role

## API Base

Fetch server-side dari `process.env.API_BASE_URL` ke Go backend. Path endpoint terpusat di `src/lib/api/endpoints.ts`.

## Categories

`competition` (Lomba), `scholarship` (Beasiswa), `course` (Course), `internship` (Magang), `seminar` (Seminar & Workshop), `organization` (UKM & Organisasi).

## Catatan

- Tidak ada integrasi Telegram. Pengingat bersifat in-app.
- Gunakan Server Components secara default; `"use client"` hanya untuk komponen interaktif.
- Mutasi memakai Server Actions, bukan fetch dari komponen klien.
