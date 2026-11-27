"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Users,
  Bookmark,
  User,
  MessageCircle,
  LayoutDashboard,
  ListChecks,
  UserCog,
  Tag,
  CalendarDays,
} from "lucide-react";

import type { Role } from "@/lib/api/types";
import { cn } from "@/lib/utils/cn";

type NavItem = { href: string; label: string; icon: React.ElementType };

const studentNav: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/explore", label: "Eksplorasi", icon: Compass },
  { href: "/communities", label: "Komunitas & UKM", icon: Users },
  { href: "/productivity", label: "Kalender Deadline", icon: CalendarDays },
  { href: "/bookmarks", label: "Tersimpan", icon: Bookmark },
  { href: "/ai-chat", label: "Pandu AI", icon: MessageCircle },
  { href: "/profile", label: "Profil Saya", icon: User },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/opportunities", label: "Peluang", icon: ListChecks },
  { href: "/admin/categories", label: "Kategori", icon: Tag },
  { href: "/admin/users", label: "Pengguna", icon: UserCog },
];

export function SidebarNav({
  role,
  variant = "sidebar",
  collapsed = false,
}: {
  role: Role;
  variant?: "sidebar" | "mobile";
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const items =
    role === "admin"
      ? adminNav
      : studentNav;

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`);
  if (variant === "mobile") {
    return (
      <nav aria-label="Navigasi utama" className="flex gap-1.5 overflow-x-auto px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:none">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors",
              isActive(item.href)
                ? "bg-[#2f5bff] text-white font-semibold shadow-xs"
                : "bg-white text-neutral-600 border border-slate-200 hover:bg-slate-100 hover:text-neutral-900",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigasi utama"
      className="flex flex-col gap-1"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            title={item.label}
            className={cn(
              "group/nav relative flex items-center rounded-xl py-2.5 text-sm font-medium transition-all duration-150 overflow-hidden",
              collapsed ? "justify-center px-0" : "gap-3 px-3.5",
              active
                ? "bg-[#2f5bff] text-white font-semibold shadow-sm"
                : "text-white/70 hover:bg-white/10 hover:text-white",
            )}
          >
            {/* Marker aktif: tetap terlihat saat sidebar terlipat */}
            {active && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-white"
              />
            )}
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {!collapsed && (
              <span className="whitespace-nowrap animate-in fade-in duration-150">{item.label}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
