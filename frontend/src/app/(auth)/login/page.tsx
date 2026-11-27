import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, CalendarClock, BookOpen } from "lucide-react";
import { LoginForm } from "@/app/(auth)/login/login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="min-h-screen flex bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Left branding panel */}
      <div className="hidden lg:flex w-1/2 bg-[#081226] border-r border-[#112347] flex-col justify-between p-12 lg:p-16 text-white">
        <div>
          {/* Logo brand */}
          <Link href="/" className="mb-14 flex items-center gap-3">
            <Image
              src="/logo-blue-64.png"
              alt="Kampusin Logo"
              width={48}
              height={48}
              priority
              className="rounded-2xl object-cover"
            />
            <div>
              <span className="font-display text-2xl font-black tracking-tight text-white uppercase">
                KAMPUSIN
              </span>
              <span className="block text-[11px] uppercase tracking-wider text-white/50 leading-none mt-0.5">
                Portal Peluang Mahasiswa
              </span>
            </div>
          </Link>

          <h1 className="font-display text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.05] max-w-lg">
            Satu pintu peluang &amp; deadline kampus.
          </h1>
          <p className="mt-5 text-base text-white/70 leading-relaxed max-w-md">
            Direktori lomba, beasiswa, seminar, course, magang, dan komunitas mahasiswa dengan pengingat tenggat pendaftaran.
          </p>

          {/* Verifiable feature checklist */}
          <div className="mt-10 flex flex-col gap-3.5 max-w-md">
            {[
              {
                icon: ShieldCheck,
                title: "Kurasi Sebelum Diterbitkan",
                desc: "Setiap peluang ditinjau admin kampus sebelum tampil di katalog.",
              },
              {
                icon: CalendarClock,
                title: "Pelacakan Tenggat Pendaftaran",
                desc: "Hindari keterlambatan pengumpulan berkas dan proposal.",
              },
              {
                icon: BookOpen,
                title: "Rekomendasi Berbasis Program Studi",
                desc: "Informasi disaring sesuai latar belakang dan minatmu.",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="flex items-start gap-3 rounded-2xl bg-white/5 border border-white/5 p-4"
                >
                  <div className="size-8 rounded-lg bg-blue-500/20 text-[#60a5fa] border border-blue-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="size-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-white">
                      {f.title}
                    </p>
                    <p className="text-xs text-white/60 mt-0.5 leading-relaxed">
                      {f.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex items-center justify-between text-xs text-white/50 uppercase">
          <span>© 2026 KAMPUSIN</span>
          <span>Portal Peluang Mahasiswa</span>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Logo */}
          <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <Image
              src="/logo-blue-64.png"
              alt="Kampusin Logo"
              width={38}
              height={38}
              className="rounded-xl object-cover"
            />
            <span className="text-xl font-black text-slate-900 uppercase">Kampusin</span>
          </Link>

          <div className="rounded-3xl border border-slate-200/90 bg-white p-8 sm:p-10 shadow-sm">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              Masuk ke Akun
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Gunakan kredensial mahasiswa atau admin kampusmu
            </p>

            <div className="mt-8">
              {/* Kosongkan bila tidak ada tujuan; server action memilih
                  dashboard sesuai role (admin ke /admin). */}
              <LoginForm next={next ?? ""} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
