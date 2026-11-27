"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  CalendarDays,
  Users,
  MessageCircle,
  User,
  Home,
  LayoutDashboard,
  ListChecks,
  Tag,
  UserCog,
  Compass,
  Menu,
} from "lucide-react";

import type { Role } from "@/lib/api/types";
import { ReminderPopover } from "@/components/layout/reminder-popover";
import { SidebarNav } from "@/components/layout/sidebar-nav";

type AppHeaderProps = {
  role: Role;
  fullName: string;
  onToggleMobileSidebar?: () => void;
};

const routeContexts: Record<
  string,
  { label: string; desc: string; icon: React.ElementType }
> = {
  "/dashboard": {
    label: "Beranda",
    desc: "Ringkasan peluang & aktivitasmu",
    icon: Home,
  },
  "/explore": {
    label: "Eksplorasi Peluang",
    desc: "Katalog lomba, beasiswa & kegiatan",
    icon: Compass,
  },
  "/communities": {
    label: "Komunitas Kampus",
    desc: "UKM & organisasi mahasiswa",
    icon: Users,
  },
  "/productivity": {
    label: "Kalender & Pengingat",
    desc: "Tenggat tersimpan & pengingat",
    icon: CalendarDays,
  },
  "/bookmarks": {
    label: "Peluang Tersimpan",
    desc: "Koleksi bookmark peluang pilihanmu",
    icon: Bookmark,
  },
  "/ai-chat": {
    label: "Pandu AI",
    desc: "Konsultasi peluang & bimbingan berkas",
    icon: MessageCircle,
  },
  "/profile": {
    label: "Profil Mahasiswa",
    desc: "Data akademik & preferensi minat",
    icon: User,
  },
  "/admin": {
    label: "Ringkasan Admin",
    desc: "Metrik katalog & pengguna",
    icon: LayoutDashboard,
  },
  "/admin/opportunities": {
    label: "Katalog Peluang",
    desc: "Kelola kurasi & status publikasi",
    icon: ListChecks,
  },
  "/admin/categories": {
    label: "Kategori Peluang",
    desc: "Taksonomi katalog peluang",
    icon: Tag,
  },
  "/admin/users": {
    label: "Kelola Pengguna",
    desc: "Akun mahasiswa & admin",
    icon: UserCog,
  },
};

export function AppHeader({
  role,
  fullName,
  onToggleMobileSidebar,
}: AppHeaderProps) {
  const pathname = usePathname();
  const initials = fullName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  // Konteks halaman untuk rute
  const context =
    routeContexts[pathname] ??
    (pathname.startsWith("/opportunities/")
      ? {
          label: "Detail Peluang",
          desc: "Informasi lengkap & panduan pendaftaran",
          icon: Compass,
        }
      : pathname.startsWith("/admin")
        ? {
            label: "Portal Admin",
            desc: "Sistem pengelolaan KAMPUSIN",
            icon: LayoutDashboard,
          }
        : null);

  const ContextIcon = context?.icon;

  return (
    <>
      {/* Mobile Top Navbar (STICKY) */}
      <header className="sticky top-0 z-30 flex flex-col border-b border-slate-200/80 bg-white/95 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              aria-label="Buka navigasi"
              className="flex size-9 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-800 hover:border-neutral-500 transition-colors cursor-pointer"
            >
              <Menu className="size-5" />
            </button>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-base font-black text-slate-900 uppercase"
            >
              <Image
                src="/logo-blue-64.png"
                alt="Kampusin"
                width={30}
                height={30}
                className="rounded-lg object-cover"
              />
              <span className="text-base font-bold tracking-tight">KAMPUSIN</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <ReminderPopover />
            <Link
              href={role === "admin" ? "/admin" : "/profile"}
              title="Buka profil"
              className="flex size-9 items-center justify-center rounded-full bg-[#2f5bff] text-xs font-bold text-white shadow-xs"
            >
              <span aria-hidden="true">{initials}</span>
              <span className="sr-only">Profil {fullName}</span>
            </Link>
          </div>
        </div>

        {/* Navigasi horizontal mobile */}
        <SidebarNav role={role} variant="mobile" />
      </header>

      {/* Desktop Top Navbar (STICKY) */}
      <header className="sticky top-0 z-20 hidden lg:flex items-center justify-between px-6 py-3 bg-white/80 backdrop-blur-md border-b border-slate-200/80 select-none transition-colors">
        {/* Kiri: Judul Konteks Halaman (tanpa tombol panel) */}
        <div className="flex items-center gap-3 min-w-0">
          {ContextIcon && (
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-200/60 text-[#2f5bff]">
              <ContextIcon className="size-4.5" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-bold text-neutral-900 leading-tight truncate">
              {context?.label ?? "KAMPUSIN"}
            </p>
            <p className="text-xs text-neutral-500 leading-none mt-1 truncate">
              {context?.desc ?? "Portal Peluang Mahasiswa Indonesia"}
            </p>
          </div>
        </div>

        {/* Kanan: Pengingat dan Avatar Pengguna */}
        <div className="flex items-center gap-3 shrink-0">
          <ReminderPopover />
          <Link
            href={role === "admin" ? "/admin" : "/profile"}
            title="Buka profil"
            className="flex items-center gap-2.5 rounded-full pl-2 pr-1.5 py-1 hover:bg-slate-100 transition-colors"
          >
            <span className="hidden xl:inline-block text-sm font-semibold text-neutral-700">
              {fullName.split(" ")[0]}
            </span>
            <span className="flex size-10 min-w-10 items-center justify-center rounded-full bg-[#2f5bff] border border-blue-400 text-white shadow-xs hover:bg-[#1f43d6] transition-colors">
              <span aria-hidden="true" className="text-sm font-bold text-white">{initials}</span>
              <span className="sr-only">Profil {fullName}</span>
            </span>
          </Link>
        </div>
      </header>
    </>
  );
}
