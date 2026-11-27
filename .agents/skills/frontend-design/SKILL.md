---
name: frontend-design
description: Build world-class, polished modern frontend user interfaces with Tailwind CSS and Next.js. Use when crafting layouts, components, typography, color harmony, responsive design, micro-interactions, and visual hierarchy.
---

# Frontend Design — Maximum Polish & Modern UI/UX

Deliver visually compelling, functional, and responsive interfaces that feel crafted by top-tier product designers.

## 1. Visual Hierarchy & Spacing Discipline
- **Spacing Scale**: Anchor layouts to an 8pt/4pt rhythm (`p-2`, `p-4`, `p-6`, `p-8`, `gap-3`, `gap-6`). Never mix arbitrary random paddings.
- **Visual Weight**: Guide the eye using contrast rather than sheer size. Prioritize:
  1. Primary actionable elements (strong accent color, solid contrast).
  2. Primary typography (navy/dark slate, semi-bold/extrabold).
  3. Secondary metadata (slate-500/600, medium font-weight, smaller size).
  4. Ambient chrome (delicate borders `border-slate-200/80`, light surfaces `#F8FAFC`).

## 2. Color Balance & Contrast
- **60-30-10 Rule**:
  - **60% Canvas/Surface**: Clean neutral whites (`#FFFFFF`) and warm soft grays/blues (`#F8FAFC`, `#F1F5F9`).
  - **30% Structure**: Deep anchoring tones for text, headers, and sidebars (`#0A1F44`).
  - **10% Accent**: Electric brand blue (`#2F5BFF` or `#1154B9`) reserved strictly for interactive CTAs, active states, and focal indicators.
- **Surface Elevation**: Avoid heavy drop-shadows. Favor crisp border containment (`border border-slate-200/80`) paired with subtle ambient blur or `shadow-xs` / `shadow-sm`.

## 3. Typography Mastery
- Maintain consistent line heights (`leading-tight` on headings, `leading-relaxed` on multiline descriptions).
- Never place low-contrast gray text on dark backgrounds; ensure WCAG AA compliance (4.5:1 minimum contrast).
- Use tabular numbers (`tabular-nums`) for deadlines, dates, counters, and statistics to prevent layout jitter.

## 4. Component States
Every interactive element must gracefully handle:
- **Default**: Recognizable affordance.
- **Hover**: Subtle lift (`hover:-translate-y-0.5`), surface shift, or border brightening (`hover:border-brand/40`).
- **Active / Pressed**: Tactile feedback (`active:scale-95`).
- **Focus-Visible**: High-visibility focus ring for accessibility (`focus-visible:ring-2 focus-visible:ring-brand`).
- **Loading / Skeleton**: Smooth pulse placeholder that preserves the layout footprint.
- **Empty State**: Clear, friendly message with an actionable recovery button.

## 5. Mobile & Responsive Refinement
- Always check 320px, 768px, and 1280px breakpoints.
- Horizontal scroll lists on mobile for chips and tabs, shifting to fluid multi-column grids on desktop.
- Touch targets must be at least 44x44px on mobile viewports.
