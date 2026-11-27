import Link from "next/link";
import { AlarmClock, ChevronRight } from "lucide-react";

import { sortByDeadline, type ReminderEvent } from "@/lib/utils/calendar";
import { categoryDot } from "@/lib/utils/category-style";
import { DeadlineIndicator } from "@/components/features/deadline-indicator";
import { formatDate } from "@/lib/utils/format";
import type { Opportunity } from "@/lib/api/types";

/** Petakan peluang berdeadline menjadi event pengingat. */
export function toReminderEvents(opportunities: Opportunity[]): ReminderEvent[] {
  return opportunities
    .filter((o) => o.deadline_at)
    .map((o) => ({
      id: o.id,
      title: o.title,
      categoryCode: o.category_code,
      categoryName: o.category_name,
      deadline: new Date(o.deadline_at as string),
      href: `/opportunities/${o.id}`,
    }));
}

function ReminderRow({ event }: { event: ReminderEvent }) {
  return (
    <Link
      href={event.href}
      className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 hover:border-[#2f5bff]/40 transition-colors"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-500">
            <span className={`size-1.5 rounded-full ${categoryDot(event.categoryCode)}`} aria-hidden="true" />
            {event.categoryName}
          </span>
          <DeadlineIndicator deadline={event.deadline.toISOString()} />
        </div>
        <p className="mt-1 truncate text-sm font-semibold text-neutral-900 group-hover:text-[#2f5bff] transition-colors">
          {event.title}
        </p>
        <p className="text-xs text-neutral-500 mt-0.5">Tenggat: {formatDate(event.deadline.toISOString())}</p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-neutral-300 group-hover:text-[#2f5bff] transition-colors" />
    </Link>
  );
}

/**
 * DeadlineReminders — panel "Deadline terdekat" sesuai pitching:
 * urutan prioritas supaya tidak ada yang terlewat. Data dari bookmark pengguna.
 */
export function DeadlineReminders({ events }: { events: ReminderEvent[] }) {
  const sorted = sortByDeadline(events);
  const now = new Date();
  const dayMs = 86_400_000;

  const upcoming = sorted.filter((ev) => ev.deadline.getTime() >= now.getTime() - dayMs);
  const overdueCount = sorted.length - upcoming.length;
  const thisWeek = upcoming.filter((ev) => ev.deadline.getTime() - now.getTime() <= 7 * dayMs);
  const later = upcoming.filter((ev) => ev.deadline.getTime() - now.getTime() > 7 * dayMs);

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlarmClock className="size-5 text-[#2f5bff]" />
          <div>
            <h2 className="text-lg font-bold tracking-tight text-neutral-900">Deadline Terdekat</h2>
            <p className="text-xs text-neutral-500">Urutan prioritas dari peluang yang kamu simpan</p>
          </div>
        </div>
        {overdueCount > 0 && (
          <span className="shrink-0 rounded-full bg-[#fef2f2] px-2.5 py-1 text-[11px] font-semibold text-[#b91c1c]">
            {overdueCount} lewat
          </span>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/60 p-8 text-center">
          <AlarmClock className="size-8 text-neutral-300" />
          <p className="text-sm font-semibold text-neutral-800">Belum ada tenggat dipantau</p>
          <p className="max-w-xs text-xs text-neutral-500 leading-relaxed">
            Simpan peluang berdeadline dari halaman Eksplorasi agar muncul di sini dan di kalender.
          </p>
          <Link
            href="/explore?sort=deadline_asc"
            className="mt-2 rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors"
          >
            Cari peluang berdeadline
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Minggu ini ({thisWeek.length})
            </h3>
            {thisWeek.length === 0 ? (
              <p className="rounded-xl bg-neutral-50 px-3 py-2.5 text-xs text-neutral-500">
                Tidak ada tenggat dalam 7 hari ke depan.
              </p>
            ) : (
              thisWeek.map((ev) => <ReminderRow key={ev.id} event={ev} />)
            )}
          </div>

          {later.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Nanti ({later.length})
              </h3>
              {later.slice(0, 3).map((ev) => (
                <ReminderRow key={ev.id} event={ev} />
              ))}
              {later.length > 3 && (
                <p className="text-xs text-neutral-500">+{later.length - 3} tenggat lainnya di kalender</p>
              )}
            </div>
          )}

          {overdueCount > 0 && (
            <p className="rounded-xl bg-[#fef2f2] border border-[#b91c1c]/20 px-3 py-2.5 text-xs text-[#b91c1c]">
              {overdueCount} tenggat sudah lewat. Periksa daftar Tersimpan untuk merapikan arsip.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
