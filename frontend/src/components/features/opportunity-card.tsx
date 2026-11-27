import Link from "next/link";
import { Bookmark, MapPin, Building2 } from "lucide-react";

import { BookmarkButton } from "@/components/features/bookmark-button";
import { DeadlineIndicator } from "@/components/features/deadline-indicator";
import { formatDate } from "@/lib/utils/format";
import { CategoryBadge } from "@/components/ui/badge";
import type { Opportunity } from "@/lib/api/types";

/**
 * OpportunityCard — kartu katalog dengan identitas biru KAMPUSIN.
 * Permukaan putih, sudut membulat, border tipis slate, dan aksen biru saat hover.
 */
export function OpportunityCard({
  opportunity,
  canBookmark = true,
}: {
  opportunity: Opportunity;
  canBookmark?: boolean;
}) {
  return (
    <article className="group relative flex h-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2f5bff]/50 hover:shadow-md">
      <div>
        {/* Top Header: Category Tag + Bookmark Action */}
        <div className="flex items-center justify-between gap-3">
          <CategoryBadge
            code={opportunity.category_code}
            label={opportunity.category_name}
          />
          <div className="shrink-0">
            {canBookmark ? (
              <BookmarkButton
                opportunityId={opportunity.id}
                bookmarked={opportunity.bookmarked}
              />
            ) : (
              <Link
                href={`/login?next=${encodeURIComponent(`/opportunities/${opportunity.id}`)}`}
                title="Masuk untuk menyimpan peluang ini"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
              >
                <Bookmark className="size-3.5" aria-hidden="true" />
                <span>Simpan</span>
              </Link>
            )}
          </div>
        </div>

        {/* Title & Summary */}
        <div className="mt-4">
          <h3 className="text-base font-bold text-neutral-900 line-clamp-2 leading-snug group-hover:text-[#2f5bff] transition-colors">
            <Link
              href={`/opportunities/${opportunity.id}`}
              className="focus:outline-none"
            >
              {opportunity.title}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-2 text-xs text-neutral-600 leading-relaxed">
            {opportunity.summary}
          </p>
        </div>
      </div>

      {/* Meta Footer */}
      <div className="mt-5 border-t border-slate-100 pt-4 flex flex-col gap-2.5">
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500">
          <Building2 className="size-3.5 shrink-0 text-neutral-400" />
          <span className="truncate">{opportunity.organizer_name}</span>
          {opportunity.location && (
            <>
              <span className="text-neutral-300">/</span>
              <MapPin className="size-3.5 shrink-0 text-neutral-400" />
              <span className="truncate">{opportunity.location}</span>
            </>
          )}
        </div>

        <div className="flex items-center justify-between pt-1 text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <DeadlineIndicator deadline={opportunity.deadline_at} />
            {opportunity.deadline_at && (
              <span className="text-neutral-500 font-normal text-[11px]">
                ({formatDate(opportunity.deadline_at)})
              </span>
            )}
          </div>
          <Link
            href={`/opportunities/${opportunity.id}`}
            aria-label={`Detail ${opportunity.title}`}
            className="inline-flex items-center gap-1 font-semibold text-[#2f5bff] hover:text-[#1f43d6] transition-colors"
          >
            <span>Detail →</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
