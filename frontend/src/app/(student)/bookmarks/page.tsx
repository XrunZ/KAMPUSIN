import type { Metadata } from "next";

import { OpportunityCard } from "@/components/features/opportunity-card";
import { ButtonLink } from "@/components/ui/button";
import { Alert, EmptyState } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Opportunity } from "@/lib/api/types";

export const metadata: Metadata = { title: "Peluang Tersimpan" };

export default async function BookmarksPage() {
  let items: Opportunity[] = [];
  let error: string | null = null;

  try {
    items = (await apiGet<Opportunity[]>(endpoints.bookmarks())).data;
  } catch (caught) {
    error =
      caught instanceof ApiError ? caught.message : "Bookmark gagal dimuat.";
  }

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
          Peluang Tersimpan
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Lomba, beasiswa, dan kegiatan yang kamu simpan untuk ditinjau kembali
        </p>
      </div>

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {!error && items.length === 0 ? (
        <EmptyState
          title="Belum ada peluang tersimpan"
          description="Simpan peluang dari halaman eksplor agar mudah dipantau dan siap sebelum deadline."
          action={<ButtonLink href="/explore" size="sm" className="rounded-full px-5 bg-[#2f5bff] text-white hover:bg-[#1f43d6] text-xs font-medium">Jelajahi Peluang</ButtonLink>}
        />
      ) : null}

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <OpportunityCard key={item.id} opportunity={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
