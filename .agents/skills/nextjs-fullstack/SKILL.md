---
name: nextjs-fullstack
description: Build full-stack web apps with Next.js App Router, TypeScript, Tailwind CSS, and REST API integration. Use when creating, scaffolding, or modifying Next.js projects including routing, server/client components, API routes, auth, and UI components.
---

# Next.js Full-Stack Skill

## Stack
- Next.js 15 App Router, TypeScript strict mode
- Tailwind CSS v4 utility-first styling
- REST API consumption via server/client fetch
- shadcn/ui component primitives (optional)

## Key Patterns
- Default to Server Components; use `"use client"` only for interactivity
- Route groups: `(public)`, `(auth)`, `(student)`, `(admin)`
- Centralize API client in `src/lib/api/`
- All pages must handle: loading, empty, error states
- Mobile-first responsive layout

## Commands
- Scaffold: `npx create-next-app@latest <name> --typescript --tailwind --app --src-dir --import-alias "@/*"`
- Dev: `npm run dev`
- Build: `npm run build`

Read `references/patterns.md` for component and folder patterns.
