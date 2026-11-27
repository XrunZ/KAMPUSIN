import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { User } from "@/lib/api/types";
import { UserForm } from "../../user-form";

export const metadata: Metadata = { title: "Ubah Pengguna" };

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let user: User | null = null;
  try {
    user = (await apiGet<User>(endpoints.admin.user(id))).data;
  } catch {
    try {
      const list = (await apiGet<User[]>(`${endpoints.admin.users}?limit=100`)).data;
      user = list.find((u) => u.id === id) ?? null;
    } catch {
      // notFound di bawah
    }
  }

  if (!user) notFound();

  return (
    <div className="flex flex-col gap-6 pb-12 max-w-lg">
      <div>
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-[#2f5bff] transition-colors mb-3"
        >
          <ChevronLeft className="size-3.5" />
          Semua Pengguna
        </Link>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 leading-tight sm:text-3xl">
          Ubah Pengguna
        </h1>
        <p className="mt-0.5 text-xs text-neutral-500">
          Ubah nama dan email akun. Role diatur dari tabel daftar pengguna.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <UserForm
          userId={user.id}
          defaultFullName={user.full_name}
          defaultEmail={user.email}
        />
      </div>
    </div>
  );
}
