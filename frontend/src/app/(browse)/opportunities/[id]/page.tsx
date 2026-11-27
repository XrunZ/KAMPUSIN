import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Bookmark } from "lucide-react";
import { notFound } from "next/navigation";

import { BookmarkButton } from "@/components/features/bookmark-button";
import { DeadlineIndicator } from "@/components/features/deadline-indicator";
import { CategoryBadge, StatusBadge } from "@/components/ui/badge";
import { Markdown } from "@/components/ui/markdown";
import { Alert } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Opportunity } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Detail peluang" };

// Tautan pendaftaran berasal dari input admin. Validasi ulang saat render agar
// data lama yang tersimpan sebelum validasi server tidak menjadi javascript:/data:.
function isSafeHttpUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();

  let opportunity: Opportunity | null = null;
  let error: string | null = null;

  try {
    opportunity = (await apiGet<Opportunity>(endpoints.opportunities(id))).data;
  } catch (caught) {
    if (caught instanceof ApiError && (caught.status === 404 || caught.status === 400)) notFound();
    error =
      caught instanceof ApiError
        ? caught.message
        : "Detail peluang gagal dimuat.";
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="danger">{error}</Alert>
        <Link href="/explore" className="text-sm font-semibold text-[#2f5bff] hover:underline">
          Kembali ke daftar peluang
        </Link>
      </div>
    );
  }

  if (!opportunity) notFound();

  return (
    <article className="flex flex-col gap-8 pb-12">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#2f5bff] transition-colors"
      >
        ← Kembali ke Eksplorasi
      </Link>

      {/* Main card */}
      <div className="rounded-3xl bg-white p-7 sm:p-10 flex flex-col gap-8">
        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge
              code={opportunity.category_code}
              label={opportunity.category_name}
            />
            {opportunity.status !== "published" ? (
              <StatusBadge status={opportunity.status} />
            ) : null}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            {opportunity.title}
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-3xl">
            {opportunity.summary}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {session ? (
              <BookmarkButton
                opportunityId={opportunity.id}
                bookmarked={opportunity.bookmarked}
                withLabel
              />
            ) : (
              <Link
                href={`/login?next=${encodeURIComponent(`/opportunities/${opportunity.id}`)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
              >
                <Bookmark className="size-3.5" aria-hidden="true" />
                Masuk untuk menyimpan
              </Link>
            )}
            {isSafeHttpUrl(opportunity.registration_url) ? (
              <a
                href={opportunity.registration_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full bg-[#2f5bff] px-5 py-2 text-xs font-medium text-white hover:bg-[#1f43d6] transition-colors"
              >
                Kunjungi Pendaftaran Resmi
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </header>

        {/* Info Grid */}
        <section className="grid gap-4 rounded-2xl bg-slate-50 p-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
              Penyelenggara
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">
              {opportunity.organizer_name}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
              Lokasi
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">
              {opportunity.location ?? "Daring / Nasional"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
              Tanggal Mulai
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">
              {formatDateTime(opportunity.start_at)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
              Tenggat Akhir
            </p>
            <div className="mt-1">
              <DeadlineIndicator deadline={opportunity.deadline_at} showDate />
            </div>
          </div>
        </section>

        {/* Description */}
        <section className="flex flex-col gap-3">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
            Rincian &amp; Syarat Kelayakan
          </h2>
          <Markdown>{opportunity.description}</Markdown>
        </section>

        <footer className="pt-4 border-t border-[#f0f0f0] flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
          <span>Diperbarui {formatDateTime(opportunity.updated_at)}</span>
          <span>Kurasi Admin KAMPUSIN</span>
        </footer>
      </div>
    </article>
  );
}
