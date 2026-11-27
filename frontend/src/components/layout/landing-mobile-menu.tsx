"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const links = [
  { href: "/explore", label: "Eksplorasi" },
  { href: "/#peluang", label: "Katalog Terbaru" },
  { href: "/#alur", label: "Cara Kerja" },
  { href: "/login", label: "Masuk" },
];

export function LandingMobileMenu() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="md:hidden relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
        className="inline-flex size-11 items-center justify-center rounded-full border border-slate-300 text-neutral-800 hover:bg-slate-100 transition-colors cursor-pointer"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
      </button>

      {open && (
        <nav className="absolute right-0 top-[52px] z-50 w-56 rounded-2xl border border-slate-300 bg-white p-3 flex flex-col gap-1 shadow-none">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-medium text-neutral-800 hover:bg-slate-100 transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/register"
            onClick={() => setOpen(false)}
            className="mt-1 rounded-xl bg-[#2f5bff] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#1f43d6] transition-colors"
          >
            Daftar Akun
          </Link>
        </nav>
      )}
    </div>
  );
}
