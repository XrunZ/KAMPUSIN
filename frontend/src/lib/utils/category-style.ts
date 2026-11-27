import type { CategoryCode } from "@/lib/api/types";

/** Warna badge kategori — dipakai di katalog Explore. */
export const categoryBadgeStyles: Record<CategoryCode, string> = {
  competition: "bg-blue-50 text-blue-700 border border-blue-200/80",
  scholarship: "bg-indigo-50 text-indigo-700 border border-indigo-200/80",
  course: "bg-sky-50 text-sky-700 border border-sky-200/80",
  internship: "bg-slate-100 text-slate-700 border border-slate-200/80",
  seminar: "bg-violet-50 text-violet-700 border border-violet-200/80",
  organization: "bg-slate-50 text-slate-600 border border-slate-200/80",
};

/** Warna titik kategori — hue sama dengan badge agar kalender dan Explore konsisten. */
export const categoryDotStyles: Record<CategoryCode, string> = {
  competition: "bg-blue-600",
  scholarship: "bg-indigo-500",
  course: "bg-sky-500",
  internship: "bg-slate-500",
  seminar: "bg-violet-500",
  organization: "bg-slate-400",
};

export const fallbackCategoryBadge =
  "bg-slate-50 text-slate-600 border border-slate-200";

export const fallbackCategoryDot = "bg-slate-400";

/** Warna titik untuk kode kategori yang datang sebagai string dari data dinamis. */
export function categoryDot(code: string) {
  return categoryDotStyles[code as CategoryCode] ?? fallbackCategoryDot;
}
