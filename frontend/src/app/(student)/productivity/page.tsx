import type { Metadata } from "next";
import Link from "next/link";

import { DeadlineCalendar } from "@/components/features/deadline-calendar";
import {
  DeadlineReminders,
  toReminderEvents,
} from "@/components/features/deadline-reminders";
import { TaskChecklist } from "./task-checklist";
import { Alert } from "@/components/ui/state";
import { endpoints } from "@/lib/api/endpoints";
import { apiGet } from "@/lib/api/client";
import { ensureSuggestedTasksAction } from "@/app/actions/tasks";
import { categoryDot } from "@/lib/utils/category-style";
import type { Opportunity, Task } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Kalender & Pengingat Deadline",
  description:
    "Kalender tenggat bulanan dan pengingat deadline peluang tersimpan di KAMPUSIN.",
};

export default async function ProductivityPage() {
  let bookmarks: Opportunity[] = [];
  let error: string | null = null;

  try {
    bookmarks = (await apiGet<Opportunity[]>(endpoints.bookmarks())).data;
  } catch {
    error = "Data pengingat gagal dimuat. Coba muat ulang halaman.";
  }

  const events = toReminderEvents(bookmarks);
  const now = new Date();
  const dayMs = 86_400_000;
  const upcoming = events.filter((ev) => ev.deadline.getTime() >= now.getTime() - dayMs);
  const thisWeek = upcoming.filter((ev) => ev.deadline.getTime() - now.getTime() <= 7 * dayMs);

  // Tugas saran dari peluang tersimpan dibuat sekali per peluang di backend,
  // supaya ikut muncul di notifikasi lonceng dan tidak hilang saat ganti perangkat.
  let tasks: Task[] = [];
  let taskError: string | null = null;
  const taskResult = await ensureSuggestedTasksAction(
    thisWeek.map((ev) => ({
      title: `Siapkan berkas: ${ev.title}`,
      due_at: ev.deadline.toISOString(),
      source_opportunity_id: ev.id,
    })),
  );
  if (taskResult.ok) {
    tasks = taskResult.items;
  } else {
    taskError = taskResult.error;
  }

  // Rincian tenggat per kategori, langsung dari data bookmark backend
  const byCategory = new Map<string, { name: string; count: number }>();
  for (const ev of events) {
    const cur = byCategory.get(ev.categoryCode);
    byCategory.set(ev.categoryCode, {
      name: ev.categoryName,
      count: (cur?.count ?? 0) + 1,
    });
  }
  const categoryBreakdown = [...byCategory.entries()].sort((a, b) => b[1].count - a[1].count);

  const stats = [
    { label: "Tenggat dipantau", value: String(events.length) },
    { label: "Deadline minggu ini", value: String(thisWeek.length) },
    { label: "Peluang tersimpan", value: String(bookmarks.length) },
    { label: "Sudah lewat", value: String(events.length - upcoming.length) },
  ];

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
          Kalender &amp; Pengingat
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Pantau tenggat peluang yang kamu simpan, diurutkan dari yang paling dekat
        </p>
      </div>

      {error ? <Alert tone="danger">{error}</Alert> : null}
      {taskError ? <Alert tone="danger">{taskError}</Alert> : null}

      {/* Ringkasan dari data bookmark nyata */}
      {!error && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <p className="text-2xl sm:text-3xl font-extrabold text-neutral-900">{stat.value}</p>
              <p className="text-xs text-neutral-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Kalender bulanan + panel deadline terdekat (sejajar di desktop) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7">
          <DeadlineCalendar events={events} />
        </section>
        <DeadlineReminders events={events} />
      </div>

      {/* Rincian per kategori, cerminan langsung data bookmark di backend */}
      {!error && events.length > 0 && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7">
          <h2 className="text-lg font-bold tracking-tight text-neutral-900">Tenggat per Kategori</h2>
          <p className="text-xs text-neutral-500 mt-0.5 mb-4">
            Semua kategori tersimpan masuk kalender otomatis
          </p>
          <div className="flex flex-wrap gap-2.5">
            {categoryBreakdown.map(([code, info]) => (
              <Link
                key={code}
                href={`/explore?category=${code}`}
                className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/60 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#2f5bff]/50 hover:text-[#2f5bff] transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full ${categoryDot(code)}`}
                />
                {info.name}
                <span className="rounded-full bg-white border border-neutral-200 px-1.5 text-[10px] font-bold text-neutral-600">
                  {info.count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Checklist persiapan berkas, tersimpan di backend agar masuk notifikasi */}
      <TaskChecklist initialTasks={tasks} />

      <p className="text-xs text-neutral-500">
        Ingin menambah peluang ke kalender? Simpan peluang berdeadline dari{" "}
        <Link href="/explore?sort=deadline_asc" className="font-medium text-[#2f5bff] underline underline-offset-4 hover:text-[#1f43d6]">
          Eksplorasi
        </Link>{" "}
        atau halaman detailnya.
      </p>
    </div>
  );
}
