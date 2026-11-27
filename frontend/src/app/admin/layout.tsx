import { AppShell } from "@/components/layout/app-shell";
import { requireAdmin } from "@/lib/auth/session";
import { apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Profile } from "@/lib/api/types";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  let fullName = "Administrator";
  try {
    const { data } = await apiGet<Profile>(endpoints.profile);
    fullName = data.full_name;
  } catch {
    // Nama hanya pelengkap tampilan; kegagalan tidak menghalangi halaman admin.
  }

  return (
    <AppShell role={session.role} fullName={fullName}>
      {children}
    </AppShell>
  );
}
