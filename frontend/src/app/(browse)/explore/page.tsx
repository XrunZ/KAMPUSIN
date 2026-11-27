import type { Metadata } from "next";
import Link from "next/link";

import { ExploreFilters } from "@/components/features/explore-filters";
import { OpportunityCard } from "@/components/features/opportunity-card";
import { Alert, EmptyState } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Category, Opportunity, PaginationMeta } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Eksplor Peluang" };

type SearchParams = {
  q?: string;
  category?: string;
  page?: string;
  sort?: string;
  limit?: string;
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const session = await getSession();
  const canBookmark = Boolean(session);
  const query = params.q?.trim() ?? "";
  const category = params.category ?? "";
  const sort = params.sort === "deadline_asc" ? "deadline_asc" : "newest";
  const page = Number(params.page ?? "1") || 1;
  // Sesuai batas backend normalizeList: 1..50, default 12.
  const rawLimit = Number(params.limit ?? "12") || 12;
  const limit = Math.min(Math.max(rawLimit, 1), 50);

  const search = new URLSearchParams();
  if (query) search.set("q", query);
  if (category) search.set("category", category);
  if (sort) search.set("sort", sort);
  search.set("page", String(page));
  search.set("limit", String(limit));

  let opportunities: Opportunity[] = [];
  let meta: PaginationMeta | null = null;
  let categories: Category[] = [];
  let error: string | null = null;

  try {
    const [list, categoryList] = await Promise.all([
      apiGet<Opportunity[]>(`${endpoints.opportunities()}?${search.toString()}`),
      apiGet<Category[]>(endpoints.categories),
    ]);
    opportunities = list.data;
    meta = (list.meta as PaginationMeta | undefined) ?? null;
    categories = categoryList.data;
  } catch (caught) {
    error =
      caught instanceof ApiError
        ? caught.message
        : "Daftar peluang gagal dimuat. Coba lagi.";
  }

  const buildHref = (patch: Partial<SearchParams>) => {
    const p = { q: query, category, sort, page: String(page), limit: String(limit), ...patch };
    const s = new URLSearchParams();
    if (p.q) s.set("q", p.q);
    if (p.category) s.set("category", p.category);
    if (p.sort && p.sort !== "newest") s.set("sort", p.sort);
    if (Number(p.limit) !== 12) s.set("limit", p.limit);
    if (Number(p.page) > 1) s.set("page", p.page);
    const qs = s.toString();
    return `/explore${qs ? `?${qs}` : ""}`;
  };

  const categoryChips = [
    { code: "", label: "Semua" },
    ...categories.map((c) => ({ code: c.code, label: c.name })),
  ];

  return (
    <div className="flex flex-col gap-6 pb-12">
      {!session && (
        <div className="flex flex-col gap-3 rounded-2xl border border-blue-200/70 bg-blue-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-slate-700">
            <span className="font-bold text-slate-900">Mode tamu.</span>{" "}
            Katalog bisa dijelajah tanpa akun. Masuk untuk menyimpan peluang dan
            memantau tenggat di kalender.
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-[#2f5bff] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors"
            >
              Daftar Akun
            </Link>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
          Eksplorasi Peluang Kampus
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Temukan dan saring lomba, beasiswa aktif, pelatihan keahlian, dan magang mahasiswa
        </p>
      </div>

      {/* Filter Bar: Pencarian langsung, Sort, & Jumlah tampil */}
      <ExploreFilters
        initialQuery={query}
        initialSort={sort}
        category={category}
        initialLimit={limit}
      />

      {/* Category filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {categoryChips.map((chip) => (
          <Link
            key={chip.code}
            href={buildHref({ category: chip.code, page: "1" })}
            className={[
              "shrink-0 rounded-full px-3.5 py-1 text-xs font-medium transition-all",
              category === chip.code
                ? "bg-[#2f5bff] text-white shadow-none"
                : "bg-white border border-slate-300/70 text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff]",
            ].join(" ")}
          >
            {chip.label}
          </Link>
        ))}
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      {!error && opportunities.length === 0 && (
        <EmptyState
          title="Tidak ada peluang ditemukan"
          description="Coba ubah kata kunci atau pilih kategori lain."
          action={
            <Link
              href="/explore"
              className="text-xs font-bold uppercase tracking-wider text-slate-900 underline underline-offset-4"
            >
              RESET FILTER
            </Link>
          }
        />
      )}

      {opportunities.length > 0 && (
        <>
          {/* Info rentang hasil yang tampil di halaman ini */}
          {meta && (
            <p className="text-xs text-neutral-500">
              Menampilkan {opportunities.length} dari {meta.total} peluang
              {meta.total_pages > 1 ? ` · halaman ${page} dari ${meta.total_pages}` : ""}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {opportunities.map((item) => (
              <OpportunityCard
                key={item.id}
                opportunity={item}
                canBookmark={canBookmark}
              />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {meta && meta.total_pages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          {page > 1 && (
            <Link
              href={buildHref({ page: String(page - 1) })}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
            >
              ← Sebelumnya
            </Link>
          )}
          <span className="text-xs text-neutral-500">
            Halaman {page} dari {meta.total_pages}
          </span>
          {page < meta.total_pages && (
            <Link
              href={buildHref({ page: String(page + 1) })}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
            >
              Berikutnya
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
