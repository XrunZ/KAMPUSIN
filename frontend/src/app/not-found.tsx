import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold text-slate-500">404</p>
      <h1 className="text-2xl font-extrabold text-slate-900">Halaman tidak ditemukan</h1>
      <p className="text-sm text-muted">
        Tautan mungkin sudah berubah atau kontennya telah dihapus.
      </p>
      <ButtonLink href="/dashboard">Kembali ke beranda</ButtonLink>
    </main>
  );
}
