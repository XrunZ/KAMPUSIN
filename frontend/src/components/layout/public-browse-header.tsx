import Image from "next/image";
import Link from "next/link";

/**
 * Header untuk halaman katalog yang bisa dibuka tanpa akun.
 * Sengaja tanpa sidebar: tamu hanya butuh jalan kembali ke beranda, katalog,
 * dan dua aksi utama (Masuk / Daftar).
 */
export function PublicBrowseHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo-blue-64.png"
            alt="KAMPUSIN"
            width={32}
            height={32}
            priority
            className="rounded-lg object-cover"
          />
          <span className="font-display text-lg font-black uppercase tracking-tight text-slate-900">
            KAMPUSIN
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-xs font-semibold text-slate-600 sm:flex">
          <Link href="/explore" className="text-[#2f5bff]">
            Eksplorasi
          </Link>
          <Link
            href="/#peluang"
            className="hover:text-[#2f5bff] transition-colors"
          >
            Katalog Terbaru
          </Link>
          <Link href="/#alur" className="hover:text-[#2f5bff] transition-colors">
            Cara Kerja
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#2f5bff] transition-colors"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors"
          >
            Daftar Akun
          </Link>
        </div>
      </div>
    </header>
  );
}
