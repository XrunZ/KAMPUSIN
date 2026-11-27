"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import {
  dayKey,
  eventsByDay,
  monthGrid,
  type ReminderEvent,
} from "@/lib/utils/calendar";
import { describeDeadline, formatTime, type DeadlineState } from "@/lib/utils/format";
import { categoryDot, categoryDotStyles } from "@/lib/utils/category-style";
import { cn } from "@/lib/utils/cn";

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const FULL_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const toneClass: Record<DeadlineState["tone"], string> = {
  neutral: "text-neutral-500",
  warning: "text-amber-700",
  danger: "text-[#b91c1c]",
  done: "text-neutral-500",
};

/** Tampilan awal: bulan berjalan, atau lompat ke bulan tenggat terdekat
 * bila bulan berjalan tidak memiliki satu pun event (data bookmark backend). */
function initialView(events: ReminderEvent[], now: Date): { year: number; month: number } {
  const hasEventsThisMonth = events.some(
    (ev) =>
      ev.deadline.getMonth() === now.getMonth() &&
      ev.deadline.getFullYear() === now.getFullYear(),
  );
  if (hasEventsThisMonth) {
    return { year: now.getFullYear(), month: now.getMonth() };
  }

  const dayMs = 86_400_000;
  const nearest = events
    .filter((ev) => ev.deadline.getTime() >= now.getTime() - dayMs)
    .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())[0];

  if (nearest) {
    return { year: nearest.deadline.getFullYear(), month: nearest.deadline.getMonth() };
  }
  return { year: now.getFullYear(), month: now.getMonth() };
}

function parseDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function dayLabel(date: Date): string {
  return `${FULL_DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function DeadlineCalendar({ events }: { events: ReminderEvent[] }) {
  const today = useMemo(() => new Date(), []);
  const [view, setView] = useState(() => initialView(events, today));
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const isViewingCurrentMonth =
    view.year === today.getFullYear() && view.month === today.getMonth();

  const byDay = useMemo(() => eventsByDay(events), [events]);
  const rows = useMemo(() => monthGrid(view.year, view.month), [view]);
  const todayKey = dayKey(today);
  const monthEventCount = events.filter(
    (ev) =>
      ev.deadline.getFullYear() === view.year && ev.deadline.getMonth() === view.month,
  ).length;

  function shiftMonth(delta: number) {
    setSelectedKey(null);
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function goToToday() {
    setSelectedKey(null);
    setView({ year: today.getFullYear(), month: today.getMonth() });
  }

  const selectedDate = selectedKey ? parseDayKey(selectedKey) : null;
  const selectedEvents = selectedKey
    ? [...(byDay.get(selectedKey) ?? [])].sort(
        (a, b) => a.deadline.getTime() - b.deadline.getTime(),
      )
    : [];

  return (
    <div className="flex h-full flex-col">
      {/* Header bulan + navigasi */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-neutral-900">
            {MONTHS[view.month]} {view.year}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {monthEventCount > 0
              ? `${monthEventCount} tenggat bulan ini`
              : "Tidak ada tenggat bulan ini"}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="flex size-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          {!isViewingCurrentMonth && (
            <button
              type="button"
              onClick={goToToday}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors cursor-pointer"
            >
              Hari ini
            </button>
          )}
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Bulan berikutnya"
            className="flex size-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors cursor-pointer"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Grid hari: sel ber-tenggat dapat diklik untuk melihat detail deadline */}
      <table className="w-full border-separate border-spacing-1">
        <thead>
          <tr>
            {WEEKDAYS.map((d) => (
              <th key={d} scope="col" className="pb-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => {
                if (!date) {
                  return <td key={j} className="h-11 sm:h-12 rounded-lg bg-neutral-50/50" />;
                }
                const key = dayKey(date);
                const dayEvents = byDay.get(key) ?? [];
                const isToday = key === todayKey;
                const isPast = date.getTime() < today.getTime() && !isToday;
                const isSelected = selectedKey === key;
                const hasEvents = dayEvents.length > 0;

                const visual = cn(
                  "h-11 sm:h-12 rounded-lg border align-top p-1 transition-colors",
                  isToday
                    ? "border-[#2f5bff] bg-blue-50"
                    : hasEvents
                      ? "border-neutral-200 bg-white"
                      : "border-neutral-100 bg-white",
                  isPast && "opacity-60",
                );

                const inner = (
                  <div className="flex h-full flex-col justify-between">
                    <span
                      className={cn(
                        "text-xs leading-none",
                        isToday
                          ? "font-bold text-[#2f5bff] underline underline-offset-4"
                          : isPast
                            ? "text-neutral-500"
                            : "text-neutral-700",
                      )}
                    >
                      {date.getDate()}
                    </span>
                    {hasEvents && (
                      <div className="flex items-center gap-0.5" aria-hidden="true">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <span
                            key={ev.id}
                            className={cn("size-1.5 rounded-full", categoryDot(ev.categoryCode))}
                          />
                        ))}
                        {dayEvents.length > 3 && (
                          <span className="text-[9px] font-bold text-neutral-500">
                            +{dayEvents.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );

                if (!hasEvents) {
                  return (
                    <td key={j} className="p-0">
                      <div className={visual}>{inner}</div>
                    </td>
                  );
                }

                return (
                  <td key={j} className="p-0">
                    <button
                      type="button"
                      onClick={() => setSelectedKey(isSelected ? null : key)}
                      aria-pressed={isSelected}
                      aria-label={`${dayLabel(date)}: ${dayEvents.length} tenggat`}
                      className={cn(
                        visual,
                        "w-full text-left cursor-pointer hover:border-[#2f5bff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2f5bff]",
                        isSelected && "ring-2 ring-black",
                      )}
                    >
                      {inner}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Panel detail hari terpilih */}
      {selectedDate ? (
        <div
          aria-live="polite"
          className="mt-3 rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-bold text-neutral-900 leading-tight">
                {dayLabel(selectedDate)}
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                {selectedEvents.length > 0
                  ? `${selectedEvents.length} tenggat pada hari ini`
                  : "Tidak ada tenggat pada tanggal ini"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedKey(null)}
              aria-label="Tutup detail hari"
              className="flex size-7 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-white hover:text-neutral-900 transition-colors cursor-pointer"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {selectedEvents.length > 0 && (
            <ul className="mt-3 flex flex-col gap-2">
              {selectedEvents.map((ev) => {
                const state = describeDeadline(ev.deadline.toISOString());
                return (
                  <li key={ev.id}>
                    <Link
                      href={ev.href}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 hover:border-[#2f5bff]/40 transition-colors"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1.5 size-2 rounded-full shrink-0",
                          categoryDot(ev.categoryCode),
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-neutral-900 leading-snug">
                          {ev.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-neutral-500">
                          {ev.categoryName} · {formatTime(ev.deadline) || "Sepanjang hari"} ·{" "}
                          <span className={cn("font-medium", state ? toneClass[state.tone] : "")}>
                            {state?.label ?? "Tenggat tercatat"}
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 mt-1 text-neutral-400" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}

      {/* Legenda kategori */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-neutral-100 pt-3">
        {Object.entries(categoryDotStyles).map(([code, color]) => {
          const label = events.find((ev) => ev.categoryCode === code)?.categoryName;
          if (!label) return null;
          return (
            <span key={code} className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500">
              <span className={cn("size-1.5 rounded-full", color)} />
              {label}
            </span>
          );
        })}
        {events.length === 0 && (
          <span className="text-[11px] text-neutral-500">
            Simpan peluang berdeadline agar markanya muncul di kalender.
          </span>
        )}
      </div>
    </div>
  );
}
