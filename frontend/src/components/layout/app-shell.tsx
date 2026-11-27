"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

import type { Role } from "@/lib/api/types";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { LogoutButton } from "@/components/features/logout-button";
import { AppHeader } from "@/components/layout/app-header";

export function AppShell({
  role,
  fullName,
  children,
}: {
  role: Role;
  fullName: string;
  children: ReactNode;
}) {
  const initials = fullName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  // State sidebar: desktop collapsed (ciut ke ikon) & mobile drawer
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kampusin.sidebar.collapsed");
      if (saved !== null) {
        setCollapsed(saved === "true");
      }
    } catch {
      // Abaikan jika localStorage tidak dapat diakses
    }
  }, []);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("kampusin.sidebar.collapsed", String(next));
      } catch {
        // Abaikan
      }
      return next;
    });
  };

  const toggleMobileSidebar = () => {
    setMobileOpen((prev) => !prev);
  };

  // Tutup drawer mobile dengan Escape agar keyboard tidak terjebak (R-39)
  useEffect(() => {
    if (!mobileOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-slate-50 text-neutral-900 lg:flex selection:bg-blue-100 selection:text-blue-900">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          role="presentation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden animate-in fade-in duration-200"
        />
      )}

      {/* Sidebar Mobile (Slide-over drawer) */}
      <aside
        aria-label="Navigasi Mobile"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between bg-[#081226] text-white lg:hidden transition-transform duration-300 ease-in-out shadow-2xl ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full justify-between p-4">
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-5 px-1.5 py-1">
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3"
              >
                <Image
                  src="/logo-blue-64.png"
                  alt="Kampusin"
                  width={38}
                  height={38}
                  className="rounded-xl object-cover"
                />
                <div>
                  <span className="text-xl font-black tracking-tight text-white uppercase font-display leading-none">
                    Kampusin
                  </span>
                  <span className="block text-[10px] uppercase tracking-wider text-white/50 leading-none mt-1">
                    Portal Peluang
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu navigasi"
                className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div onClick={() => setMobileOpen(false)}>
              <SidebarNav role={role} />
            </div>
          </div>

          <div className="border-t border-white/10 pt-3 mt-auto shrink-0">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 p-2.5 border border-white/5">
              <Link
                href={role === "admin" ? "/admin" : "/profile"}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 min-w-0 flex-1 hover:opacity-90"
              >
                <div className="size-9 rounded-full bg-[#2f5bff] flex items-center justify-center shrink-0 text-white font-bold">
                  <span className="text-xs font-bold text-white">{initials}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white truncate leading-tight">
                    {fullName}
                  </p>
                  <p className="text-[10px] text-white/50 uppercase tracking-wider font-medium leading-none mt-1">
                    {role === "admin" ? "ADMIN" : "MAHASISWA"}
                  </p>
                </div>
              </Link>
              <LogoutButton compact />
            </div>
          </div>
        </div>
      </aside>

      {/* Sidebar Desktop — BISA DIBUKA & DITUTUP CUKUP DENGAN MENGKLIK SIDEBAR / HEADER BRAND */}
      <aside
        aria-label="Navigasi Desktop"
        className={`hidden shrink-0 flex-col justify-between bg-[#081226] text-white lg:flex border-r border-[#112347] sticky top-0 h-screen select-none z-30 transition-[width] duration-300 ease-in-out overflow-hidden ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div className="flex flex-col h-full justify-between p-3.5">
          {/* Top segment: Brand & Navigation */}
          <div className="flex flex-col">
            {/* Brand Header — KLIK AREA INI LANGSUNG MEMBUKA / MENUTUP SIDEBAR (TANPA PERLU TOMBOL TERPISAH) */}
            <button
              type="button"
              onClick={toggleSidebar}
              title={collapsed ? "Klik untuk membuka navigasi" : "Klik untuk menciutkan navigasi"}
              aria-label={collapsed ? "Buka navigasi sidebar" : "Tutup navigasi sidebar"}
              className="mb-5 flex items-center gap-3 px-1.5 py-1.5 shrink-0 rounded-xl hover:bg-white/5 transition-colors cursor-pointer text-left w-full group/brand"
            >
              <Image
                src="/logo-blue-64.png"
                alt="Kampusin"
                width={38}
                height={38}
                className="rounded-xl object-cover shrink-0 transition-transform group-hover/brand:scale-105"
                style={{ width: 38, height: 38 }}
              />
              {!collapsed && (
                <div className="min-w-0 whitespace-nowrap animate-in fade-in duration-200">
                  <span className="text-xl font-black tracking-tight text-white uppercase font-display leading-none">
                    Kampusin
                  </span>
                  <span className="block text-[10px] uppercase tracking-wider text-white/50 leading-none mt-1.5">
                    Portal Peluang
                  </span>
                </div>
              )}
            </button>

            {/* Nav Menu */}
            <SidebarNav role={role} collapsed={collapsed} />
          </div>

          {/* User footer */}
          <div className="border-t border-white/10 pt-3 mt-auto shrink-0 overflow-hidden">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 p-2 border border-white/5 whitespace-nowrap">
              <Link
                href={role === "admin" ? "/admin" : "/profile"}
                title={`Profil ${fullName}`}
                className="flex items-center gap-2.5 min-w-0 flex-1 hover:opacity-90 transition-opacity"
              >
                <div className="size-9 rounded-full bg-[#2f5bff] flex items-center justify-center shrink-0 text-white font-bold">
                  <span className="text-xs font-bold text-white">{initials}</span>
                </div>
                {!collapsed && (
                  <div className="min-w-0 flex-1 animate-in fade-in duration-200">
                    <p className="text-sm font-bold text-white truncate leading-tight">
                      {fullName}
                    </p>
                    <p className="text-[10px] text-white/50 uppercase tracking-wider font-medium leading-none mt-1">
                      {role === "admin" ? "ADMIN" : "MAHASISWA"}
                    </p>
                  </div>
                )}
              </Link>

              {!collapsed && <LogoutButton compact />}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* App Header (Sticky Top) */}
        <AppHeader
          role={role}
          fullName={fullName}
          onToggleMobileSidebar={toggleMobileSidebar}
        />

        {/* Content Area */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}

