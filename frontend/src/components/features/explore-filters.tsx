"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";

import { Select } from "@/components/ui/field";

export function ExploreFilters({
  initialQuery = "",
  initialSort = "newest",
  category = "",
  initialLimit = 12,
}: {
  initialQuery?: string;
  initialSort?: string;
  category?: string;
  /** Jumlah item per halaman; backend membatasi maksimal 50. */
  initialLimit?: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [queryInput, setQueryInput] = useState(initialQuery);

  const [prevQuery, setPrevQuery] = useState(initialQuery);
  if (initialQuery !== prevQuery) {
    setPrevQuery(initialQuery);
    setQueryInput(initialQuery);
  }

  const applyFilters = (newQuery: string, newSort: string, newLimit: number = initialLimit) => {
    const params = new URLSearchParams(searchParams.toString());
    const cleanQuery = newQuery.trim();

    if (cleanQuery) {
      params.set("q", cleanQuery);
    } else {
      params.delete("q");
    }

    if (newSort && newSort !== "newest") {
      params.set("sort", newSort);
    } else {
      params.delete("sort");
    }

    if (newLimit !== 12) {
      params.set("limit", String(newLimit));
    } else {
      params.delete("limit");
    }

    params.set("page", "1");
    if (category) {
      params.set("category", category);
    } else {
      params.delete("category");
    }

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/explore?${qs}` : "/explore");
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(queryInput, initialSort);
  };

  const handleSortChange = (newSort: string) => {
    applyFilters(queryInput, newSort);
  };

  const handleLimitChange = (newLimit: string) => {
    applyFilters(queryInput, initialSort, Number(newLimit) || 12);
  };

  const handleClearQuery = () => {
    setQueryInput("");
    applyFilters("", initialSort);
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-neutral-300/80 bg-white p-3.5 sm:p-4">
      <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
        {/* Form Pencarian Langsung di Bagian Filter */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative flex-1 flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4.5 text-neutral-400" aria-hidden="true" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Cari nama lomba, beasiswa, kampus, atau topik..."
              aria-label="Cari peluang"
              className="w-full rounded-xl border border-neutral-300 bg-neutral-50/70 pl-10.5 pr-9 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-[#2f5bff] focus:outline-none focus:ring-1 focus:ring-[#2f5bff] transition-all"
            />
            {queryInput && (
              <button
                type="button"
                onClick={handleClearQuery}
                title="Hapus pencarian"
                aria-label="Hapus teks pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-0.5 transition-colors cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="shrink-0 rounded-xl bg-[#2f5bff] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1f43d6] transition-colors cursor-pointer disabled:opacity-50"
          >
            {isPending ? "Mencari..." : "Cari"}
          </button>
        </form>

        {/* Dropdown Pengurutan + Jumlah per halaman */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
          <div className="flex items-center gap-2">
            <label htmlFor="explore-sort" className="text-xs font-medium text-neutral-600">
              Urutkan:
            </label>
            <Select
              id="explore-sort"
              value={initialSort}
              onChange={(e) => handleSortChange(e.target.value)}
              disabled={isPending}
              className="w-auto border-neutral-300 bg-neutral-50/70 py-2 pl-3 text-xs font-medium text-neutral-800 focus:bg-white"
            >
              <option value="newest">Terbaru Dipublikasikan</option>
              <option value="deadline_asc">Deadline Terdekat</option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="explore-limit" className="text-xs font-medium text-neutral-600">
              Tampilkan:
            </label>
            <Select
              id="explore-limit"
              value={String(initialLimit)}
              onChange={(e) => handleLimitChange(e.target.value)}
              disabled={isPending}
              title="Jumlah peluang yang ditampilkan per halaman"
              aria-label="Jumlah peluang per halaman"
              className="w-auto border-neutral-300 bg-neutral-50/70 py-2 pl-3 text-xs font-medium text-neutral-800 focus:bg-white"
            >
              <option value="12">12</option>
              <option value="24">24</option>
              <option value="50">50</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Info Tag Kata Kunci Aktif jika ada query */}
      {initialQuery && (
        <div className="flex items-center gap-2 pt-1 border-t border-neutral-100">
          <span className="text-xs text-neutral-500">Hasil untuk:</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2f5bff] border border-[#2f5bff] text-white font-semibold text-xs px-2.5 py-0.5">
            <span>&ldquo;{initialQuery}&rdquo;</span>
            <button
              type="button"
              onClick={handleClearQuery}
              title="Reset pencarian"
              aria-label="Reset pencarian"
              className="hover:text-red-600 transition-colors cursor-pointer"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
