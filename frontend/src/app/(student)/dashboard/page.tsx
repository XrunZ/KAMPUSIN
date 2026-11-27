import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Trophy,
  GraduationCap,
  BookOpen,
  Briefcase,
  Users,
  Presentation,
  AlarmClock,
  ChevronRight,
} from "lucide-react";

import { OpportunityCard } from "@/components/features/opportunity-card";
import { Alert } from "@/components/ui/state";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError, apiGet } from "@/lib/api/client";
import type { Opportunity, Recommendation } from "@/lib/api/types";

export const metadata: Metadata = { title: "Beranda" };

async function loadDashboard() {
  const results = await Promise.allSettled([
    apiGet<Recommendation[]>(endpoints.recommendations),
    apiGet<Opportunity[]>(`${endpoints.opportunities()}?limit=4&sort=newest`),
    apiGet<Opportunity[]>(endpoints.bookmarks()),
  ]);

  // Sesi tidak sah (token milik akun yang sudah tidak ada) → paksa login ulang.
  for (const result of results) {
    if (
      result.status === "rejected" &&
      result.reason instanceof ApiError &&
      (result.reason.status === 401 || result.reason.status === 404)
    ) {
      redirect("/login");
    }
  }

  const pick = <T,>(index: number): T | null =>
    results[index].status === "fulfilled"
      ? (results[index] as PromiseFulfilledResult<{ data: T }>).value.data
      : null;

  return {
    recommendations: pick<Recommendation[]>(0) ?? [],
    latest: pick<Opportunity[]>(1) ?? [],
    bookmarks: pick<Opportunity[]>(2) ?? [],
    failed: results.every((result) => result.status === "rejected"),
  };
}

const quickAccess = [
  { label: "Lomba", icon: Trophy, href: "/explore?category=competition" },
  { label: "Beasiswa", icon: GraduationCap, href: "/explore?category=scholarship" },
  { label: "Course", icon: BookOpen, href: "/explore?category=course" },
  { label: "Magang", icon: Briefcase, href: "/explore?category=internship" },
  { label: "Seminar", icon: Presentation, href: "/explore?category=seminar" },
  { label: "UKM & Komunitas", icon: Users, href: "/communities" },
];

export default async function DashboardPage() {
  const { latest, bookmarks, recommendations, failed } = await loadDashboard();

  const now = new Date();
  const dayMs = 86_400_000;
  const dated = bookmarks.filter((o) => o.deadline_at);
  const upcoming = dated.filter((o) => new Date(o.deadline_at as string).getTime() >= now.getTime() - dayMs);
  const thisWeek = upcoming.filter(
    (o) => new Date(o.deadline_at as string).getTime() - now.getTime() <= 7 * dayMs,
  );

  const displayItems =
    recommendations.length > 0
      ? recommendations.map((r) => r.opportunity)
      : latest;

  return (
    <div className="flex flex-col gap-10 pb-12">
      {failed ? (
        <Alert tone="danger">
          Data beranda gagal dimuat. Coba muat ulang halaman.
        </Alert>
      ) : null}
      {/* Ringkasan: data nyata, tanpa hero dekoratif */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2f5bff]">
              Ringkasan hari ini
            </p>
            <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-neutral-900 sm:text-3xl">
              Pantau peluang yang kamu simpan.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">
              Cari kegiatan, lomba, beasiswa, dan komunitas dalam satu direktori.
              Simpan yang relevan, lalu pantau tenggatnya sampai berkas lengkap.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
              <Link
                href="/explore"
                className="inline-flex items-center rounded-full bg-[#2f5bff] px-5 py-2.5 font-semibold text-white transition-colors hover:bg-[#1f43d6]"
              >
                Cari peluang baru
              </Link>
              <Link
                href="/productivity"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 font-medium text-slate-700 transition-colors hover:border-[#2f5bff] hover:text-[#2f5bff]"
              >
                <AlarmClock className="size-4 text-[#2f5bff]" aria-hidden="true" />
                Kalender &amp; pengingat
              </Link>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 lg:w-72">
            <Link
              href="/productivity"
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-[#2f5bff]/50"
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Deadline minggu ini
              </p>
              <p className="mt-2 text-2xl font-black text-[#2f5bff]">{thisWeek.length}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">dari peluang tersimpan</p>
            </Link>
            <Link
              href="/bookmarks"
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-[#2f5bff]/50"
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Peluang tersimpan
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">{bookmarks.length}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">{upcoming.length} masih berjalan</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Akses cepat per kategori */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
              Kategori peluang
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Enam kanal informasi yang dikurasi admin KAMPUSIN
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickAccess.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2f5bff]/50 hover:shadow-sm"
              >
                <div className="size-12 rounded-xl bg-blue-50 text-[#2f5bff] flex items-center justify-center group-hover:bg-[#2f5bff] group-hover:text-white transition-colors mb-3">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-semibold text-neutral-800 group-hover:text-[#2f5bff] transition-colors">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Rekomendasi / terbaru */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
              {recommendations.length > 0 ? "Rekomendasi untukmu" : "Peluang terbaru"}
            </h2>
            {recommendations.length > 0 && (
              <p className="text-xs text-neutral-500 mt-0.5">
                Disesuaikan dengan minat dan program studimu
              </p>
            )}
          </div>
          <Link
            href="/explore"
            className="flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-[#2f5bff] hover:underline underline-offset-4 transition-colors"
          >
            Lihat semua <ChevronRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {failed ? null : displayItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
            <p className="text-base font-bold text-slate-900">Belum ada peluang aktif.</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Admin belum menerbitkan peluang. Mungkin minat profilmu juga belum diisi.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                href="/profile"
                className="rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-bold text-white hover:bg-[#1f43d6] transition-colors shadow-xs"
              >
                Atur minat di profil
              </Link>
              <Link
                href="/explore"
                className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
              >
                Buka eksplorasi
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {displayItems.map((opp) => (
              <OpportunityCard key={opp.id} opportunity={opp} />
            ))}
          </div>
        )}
      </section>

      {/* Bookmark aktif */}
      {bookmarks.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
                Sedang kamu pantau
              </h2>
            </div>
            <Link
              href="/bookmarks"
              className="flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-[#2f5bff] transition-colors"
            >
              Lihat semua tersimpan <ChevronRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.slice(0, 3).map((opp) => (
              <OpportunityCard key={opp.id} opportunity={opp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
