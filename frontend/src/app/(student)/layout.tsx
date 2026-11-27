import { redirect } from "next/navigation";

import { ChatWidget } from "@/components/features/chat-widget";
import { AppShell } from "@/components/layout/app-shell";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Profile } from "@/lib/api/types";
import { requireSession } from "@/lib/auth/session";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  // Area ini khusus mahasiswa; admin diarahkan ke dashboard pengelola.
  if (session.role === "admin") redirect("/admin");

  let fullName = "Mahasiswa";
  try {
    const { data } = await apiGet<Profile>(endpoints.profile);
    fullName = data.full_name;
  } catch (error) {
    // Profil tidak ada (404) berarti sesi mengacu pada akun yang sudah dihapus;
    // perlakukan sama seperti sesi kedaluwarsa agar pengguna login ulang.
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 404)
    )
      redirect("/login");
  }

  return (
    <AppShell role={session.role} fullName={fullName}>
      {children}
      <ChatWidget />
    </AppShell>
  );
}
