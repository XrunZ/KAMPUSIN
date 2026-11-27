import { ChatWidget } from "@/components/features/chat-widget";
import { AppShell } from "@/components/layout/app-shell";
import { PublicBrowseHeader } from "@/components/layout/public-browse-header";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Profile } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";

function GuestFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <PublicBrowseHeader />
      <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}

/**
 * Layout katalog publik. Pengunjung tanpa akun melihat header ringkas,
 * sedangkan pengguna yang sudah login tetap mendapat AppShell penuh.
 * Otorisasi data tetap ditegakkan backend.
 */
export default async function BrowseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) return <GuestFrame>{children}</GuestFrame>;

  let fullName = "Mahasiswa";
  try {
    const { data } = await apiGet<Profile>(endpoints.profile);
    fullName = data.full_name;
  } catch (error) {
    // Token ada tapi tidak lagi valid (mis. sesi dicabut): tampilkan mode tamu
    // alih-alih memantulkan pengguna ke halaman login.
    if (error instanceof ApiError) return <GuestFrame>{children}</GuestFrame>;
  }

  return (
    <AppShell role={session.role} fullName={fullName}>
      {children}
      <ChatWidget />
    </AppShell>
  );
}
