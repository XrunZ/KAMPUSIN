import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Clock, Building2, MapPin } from "lucide-react";

import { apiGet } from "@/lib/api/client";
import { describeDeadline, formatDate } from "@/lib/utils/format";
import { categoryDot } from "@/lib/utils/category-style";
import { endpoints } from "@/lib/api/endpoints";
import { LandingMobileMenu } from "@/components/layout/landing-mobile-menu";
import type {
  Category,
  Opportunity,
  PaginationMeta,
} from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Portal Lomba, Beasiswa & Komunitas Mahasiswa",
  description:
    "Direktori lomba, beasiswa, seminar, course, magang, dan komunitas mahasiswa dengan pelacak tenggat pendaftaran. Katalog bisa dijelajah tanpa akun.",
};

type FeaturedCard = {
  id: string;
  title: string;
  category_name: string;
  category_code: string;
  organizer_name: string;
  location: string;
  deadline_text: string;
  deadline_date: string | null;
  summary: string;
};

// Placeholder yang jujur: dipakai hanya saat API katalog tidak dapat dihubungi.
// Selalu ditandai "CONTOH" agar tidak disangka data katalog sungguhan.
const fallbackOpportunities: FeaturedCard[] = [
  {
    id: "placeholder-competition",
    title: "CONTOH KARTU KOMPETISI",
    category_name: "KOMPETISI",
    category_code: "competition",
    organizer_name: "Kurasi Admin KAMPUSIN",
    location: "Nasional",
    deadline_text: "CONTOH",
    deadline_date: null,
    summary:
      "Kartu ini hanya contoh tampilan. Katalog langsung sedang tidak dapat dihubungi, coba muat ulang halaman.",
  },
  {
    id: "placeholder-scholarship",
    title: "CONTOH KARTU BEASISWA",
    category_name: "BEASISWA",
    category_code: "scholarship",
    organizer_name: "Kurasi Admin KAMPUSIN",
    location: "Nasional",
    deadline_text: "CONTOH",
    deadline_date: null,
    summary:
      "Kartu ini hanya contoh tampilan. Data katalog akan muncul di sini setelah server katalog merespons.",
  },
  {
    id: "placeholder-seminar",
    title: "CONTOH KARTU SEMINAR",
    category_name: "SEMINAR",
    category_code: "seminar",
    organizer_name: "Kurasi Admin KAMPUSIN",
    location: "Daring",
    deadline_text: "CONTOH",
    deadline_date: null,
    summary:
      "Kartu ini hanya contoh tampilan. Semua tenggat pendaftaran tampil pada kartu katalog yang sebenarnya.",
  },
  {
    id: "placeholder-organization",
    title: "CONTOH KARTU KOMUNITAS",
    category_name: "KOMUNITAS",
    category_code: "organization",
    organizer_name: "Kurasi Admin KAMPUSIN",
    location: "Kampus",
    deadline_text: "CONTOH",
    deadline_date: null,
    summary:
      "Kartu ini hanya contoh tampilan. Rekrutmen UKM dan komunitas kampus tampil di kanal Komunitas.",
  },
];

async function getFeaturedOpportunities(): Promise<{
  items: FeaturedCard[];
  isFallback: boolean;
}> {
  try {
    const res = await apiGet<Opportunity[]>(
      `${endpoints.opportunities()}?limit=4&sort=newest`,
    );
    if (res.data && res.data.length > 0) {
      return {
        isFallback: false,
        items: res.data.map((item) => {
          let deadline_text = "TERBUKA";
          if (item.deadline_at) {
            const state = describeDeadline(item.deadline_at);
            deadline_text = state ? state.label.toUpperCase() : "FLEKSIBEL";
          }
          return {
            id: item.id,
            title: item.title,
            category_name: (item.category_name || "PELUANG").toUpperCase(),
            category_code: item.category_code,
            organizer_name: item.organizer_name || "Penyelenggara Resmi",
            location: item.location || "Indonesia",
            deadline_text,
            deadline_date: item.deadline_at ? formatDate(item.deadline_at) : null,
            summary: item.summary || item.description.slice(0, 115),
          };
        }),
      };
    }
  } catch {
    // API tidak merespons, tampilkan kartu contoh yang ditandai jelas
  }
  return { items: fallbackOpportunities, isFallback: true };
}

type CatalogSnapshot = {
  total: number | null;
  categoryCount: number | null;
  upcoming: Opportunity[];
};

async function getCatalogSnapshot(): Promise<CatalogSnapshot> {
  const [totalRes, categoryRes, upcomingRes] = await Promise.allSettled([
    apiGet<Opportunity[]>(`${endpoints.opportunities()}?limit=1`),
    apiGet<Category[]>(endpoints.categories),
    apiGet<Opportunity[]>(
      `${endpoints.opportunities()}?limit=3&sort=deadline_asc`,
    ),
  ]);

  const meta =
    totalRes.status === "fulfilled"
      ? (totalRes.value.meta as PaginationMeta | undefined)
      : undefined;
  const upcoming =
    upcomingRes.status === "fulfilled"
      ? upcomingRes.value.data
          .filter((item) => Boolean(item.deadline_at))
          .slice(0, 3)
      : [];

  return {
    total: meta?.total ?? null,
    categoryCount:
      categoryRes.status === "fulfilled" ? categoryRes.value.data.length : null,
    upcoming,
  };
}

export default async function HomePage() {
  const [{ items: opportunities, isFallback }, snapshot] = await Promise.all([
    getFeaturedOpportunities(),
    getCatalogSnapshot(),
  ]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* ── TOPBAR: FLOATING CONTAINER ───────────────────── */}
      <header className="sticky top-0 z-50 flex h-24 w-full items-center justify-center px-4 pointer-events-none">
        <div className="pointer-events-auto mx-auto flex w-full max-w-[1140px] items-center justify-between rounded-full bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-xs px-6 py-3">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo-blue-64.png"
              alt="Kampusin Logo"
              width={36}
              height={36}
              priority
              className="rounded-xl object-cover"
            />
            <span className="font-display text-2xl font-black tracking-tight text-slate-900 uppercase leading-none">
              KAMPUSIN
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link href="/explore" className="hover:text-[#2f5bff] transition-colors">
              Eksplorasi
            </Link>
            <Link href="#peluang" className="hover:text-[#2f5bff] transition-colors">
              Katalog Terbaru
            </Link>
            <Link href="#alur" className="hover:text-[#2f5bff] transition-colors">
              Cara Kerja
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-3">
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-xs font-semibold text-slate-700 hover:text-[#2f5bff] transition-colors"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#2f5bff] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1f43d6] shadow-xs transition-colors"
              >
                Daftar Akun
              </Link>
            </div>
            <LandingMobileMenu />
          </div>
        </div>
      </header>

      {/* ── HERO SECTION ────── */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pt-4 pb-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Column */}
          <div className="flex min-w-0 flex-col lg:col-span-7">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[72px] font-extrabold tracking-tight leading-[0.96] text-slate-900">
              Satu pintu
              <br />
              peluang &amp;
              <br className="sm:hidden" />{" "}
              deadline
              <br />
              <span className="text-[#2f5bff] underline decoration-[#2f5bff]/30 decoration-8 underline-offset-8">
                mahasiswa.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600">
              Direktori lomba, beasiswa, seminar, course, magang, dan komunitas
              kampus. Katalognya terbuka untuk dilihat tanpa akun; masuk hanya
              saat kamu ingin menyimpan peluang dan memantau tenggat.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-[#2f5bff]" />
                {snapshot.total ?? "—"} peluang aktif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-slate-400" />
                {snapshot.categoryCount ?? "—"} kategori
              </span>
              <span>Tanpa akun bisa dijelajah</span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/explore"
                className="inline-flex items-center rounded-full bg-[#2f5bff] px-7 py-3.5 text-xs font-bold text-white hover:bg-[#1f43d6] shadow-sm transition-colors"
              >
                <span>Buka Katalog Peluang</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center rounded-full border border-slate-300 bg-white px-6 py-3.5 text-xs font-semibold text-slate-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
              >
                Buat Akun Mahasiswa
              </Link>
            </div>
          </div>

          {/* Right Column: live catalog snapshot */}
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-7 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Katalog Saat Ini
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/60 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#2f5bff]">
                  <span className="size-1.5 rounded-full bg-[#2f5bff]" />
                  Terbuka
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="font-display text-4xl font-extrabold leading-none text-slate-900">
                    {snapshot.total ?? "—"}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                    Peluang aktif
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="font-display text-4xl font-extrabold leading-none text-slate-900">
                    {snapshot.categoryCount ?? "—"}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                    Kategori
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Tenggat terdekat
                  </p>
                  <Link
                    href="/explore?sort=deadline_asc"
                    className="text-[11px] font-semibold text-[#2f5bff] hover:underline underline-offset-4"
                  >
                    Lihat semua
                  </Link>
                </div>

                <ul className="mt-3 space-y-1">
                  {snapshot.upcoming.length > 0 ? (
                    snapshot.upcoming.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/opportunities/${item.id}`}
                          className="group flex min-w-0 items-start gap-3 rounded-xl border border-transparent px-2 py-2 hover:border-slate-200 hover:bg-slate-50 transition-colors"
                        >
                          <span
                            className={`mt-1.5 size-2 shrink-0 rounded-full ${categoryDot(item.category_code)}`}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold text-slate-900 group-hover:text-[#2f5bff]">
                              {item.title}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-slate-500">
                              {formatDate(item.deadline_at)} ·{" "}
                              {item.category_name}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))
                  ) : (
                    <li className="rounded-xl border border-dashed border-slate-200 px-3 py-5 text-center text-[11px] text-slate-500">
                      Belum ada tenggat yang tercatat.
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-[11px]">
                <span className="text-slate-500">
                  Dikurasi admin KAMPUSIN
                </span>
                <Link
                  href="/explore"
                  className="font-bold text-[#2f5bff] hover:text-[#1f43d6] hover:underline underline-offset-4"
                >
                  Jelajahi katalog →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SHOWCASE GRID ───────────── */}
      <section
        id="peluang"
        className="mx-auto w-full max-w-[1200px] scroll-mt-28 px-4 py-16 sm:px-6"
      >
        <div className="mb-10 flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[0.95] text-slate-900">
              Peluang Terbaru
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Data asli katalog. Klik kartu untuk membaca detail tanpa login.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#2f5bff] transition-colors hover:text-[#1f43d6]"
          >
            <span>Katalog Lengkap →</span>
          </Link>
        </div>

        {/* Penanda jujur saat katalog langsung tidak dapat dihubungi */}
        {isFallback && (
          <p
            role="status"
            className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-600"
          >
            Katalog sedang tidak dapat dihubungi. Kartu di bawah hanya contoh
            tampilan, bukan peluang sungguhan.
          </p>
        )}

        {/* 4 Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {opportunities.map((opp) => (
            <article
              key={opp.id}
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2f5bff]/50 hover:shadow-md"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold uppercase text-slate-700">
                    <span
                      className={`size-1.5 rounded-full ${categoryDot(opp.category_code)}`}
                    />
                    {opp.category_name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700">
                    <Clock className="size-3 text-[#2f5bff]" aria-hidden="true" />
                    <span>{opp.deadline_text}</span>
                  </span>
                </div>

                <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900">
                  <Link
                    href={`/opportunities/${opp.id}`}
                    className="hover:text-[#2f5bff] transition-colors"
                  >
                    {opp.title}
                  </Link>
                </h3>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <div className="flex min-w-0 items-center gap-1.5 truncate">
                    <Building2
                      className="size-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span className="truncate">{opp.organizer_name}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-1.5 truncate">
                    <MapPin
                      className="size-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>{opp.location}</span>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {opp.summary}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                <Link
                  href={`/opportunities/${opp.id}`}
                  className="flex items-center gap-1 font-semibold text-[#2f5bff] hover:text-[#1f43d6] hover:underline underline-offset-4"
                >
                  <span>Detail →</span>
                </Link>
                <span className="text-[11px] text-slate-400">
                  {opp.deadline_date ?? "Tanpa tenggat"}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Navy section */}
      <section
        id="alur"
        className="mx-auto w-full max-w-[1200px] scroll-mt-28 px-4 py-12 sm:px-6"
      >
        <div className="rounded-3xl bg-[#0b1b3a] p-10 text-white shadow-xl sm:p-16">
          <h2 className="max-w-4xl font-display text-4xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-6xl">
            Informasi Penting Tanpa Terlewat.
          </h2>

          <div className="mt-10 grid gap-10 border-t border-white/10 pt-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <p className="text-lg leading-relaxed text-white/90">
                Info lomba dan beasiswa selama ini tersebar di grup pesan dalam
                format poster, tautan mati, atau tanpa tanggal tenggat yang
                jelas.
              </p>
              <p className="mt-4 text-base leading-relaxed text-white/70">
                Kampusin memusatkan info dari penyelenggara, menyimpan tanggal
                tenggat, dan mengingatkanmu sebelum pendaftaran ditutup.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 lg:col-span-5">
              <p className="mb-4 text-xs font-bold uppercase tracking-wider text-[#93b4ff]">
                Alur Kurasi Kampusin
              </p>
              <div className="space-y-4 text-xs">
                <div className="border-b border-white/10 pb-3">
                  <span className="text-white/50">01 / Satu direktori</span>
                  <p className="mt-0.5 font-bold text-white">
                    Lomba, beasiswa, seminar, course, magang &amp; UKM
                  </p>
                </div>
                <div className="border-b border-white/10 pb-3">
                  <span className="text-white/50">02 / Kalender tenggat</span>
                  <p className="mt-0.5 font-bold text-white">
                    Pengingat mundur untuk peluang yang kamu simpan
                  </p>
                </div>
                <div>
                  <span className="text-white/50">03 / Rekomendasi minat</span>
                  <p className="mt-0.5 font-bold text-white">
                    Kurasi sesuai program studi &amp; kategori pilihanmu
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CALL TO ACTION ───────────────────────── */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pb-20 sm:px-6">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-sm sm:p-16">
          <h3 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight text-slate-900 sm:text-6xl">
            Simpan Peluang Pertamamu.
          </h3>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Buat akun untuk menyimpan peluang, memantau tenggat di kalender, dan
            menerima pengingat sebelum pendaftaran ditutup.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center rounded-full bg-[#2f5bff] px-8 py-3.5 text-xs font-bold text-white hover:bg-[#1f43d6] shadow-sm transition-colors"
            >
              <span>Buat Akun Mahasiswa</span>
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-xs font-semibold text-slate-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
            >
              Lihat Katalog Terbuka
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────── */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/logo-blue-64.png"
              alt="Logo KAMPUSIN"
              width={28}
              height={28}
              className="rounded-lg object-cover"
            />
            <span className="font-display text-lg font-black uppercase text-slate-900">
              KAMPUSIN
            </span>
            <span className="text-xs text-slate-500">
              · Direktori Peluang Mahasiswa © 2026
            </span>
          </div>

          <div className="flex gap-6 text-xs font-medium text-slate-600">
            <Link href="/explore" className="hover:text-[#2f5bff] transition-colors">
              Eksplorasi
            </Link>
            <Link href="#peluang" className="hover:text-[#2f5bff] transition-colors">
              Katalog
            </Link>
            <Link href="#alur" className="hover:text-[#2f5bff] transition-colors">
              Cara Kerja
            </Link>
            <Link href="/login" className="hover:text-[#2f5bff] transition-colors">
              Masuk
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
