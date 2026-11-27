import type { Metadata } from "next";
import Link from "next/link";
import { UserCheck } from "lucide-react";

import { RoleSelect } from "@/components/features/role-select";
import { AdminSearch } from "@/components/features/admin-search";
import { Alert, EmptyState } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PaginationMeta, User } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";
import { DeleteUserButton } from "./delete-user-button";
import { ResetPasswordButton } from "./reset-password-button";

export const metadata: Metadata = { title: "Kelola Pengguna" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  let users: User[] = [];
  let total: number | null = null;
  let error: string | null = null;
  const session = await getSession();

  const search = new URLSearchParams({ limit: "100" });
  if (query) search.set("q", query);

  try {
    const res = await apiGet<User[]>(`${endpoints.admin.users}?${search.toString()}`);
    users = res.data;
    total = (res.meta as PaginationMeta | undefined)?.total ?? null;
  } catch (caught) {
    error = caught instanceof ApiError ? caught.message : "Data pengguna gagal dimuat.";
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
          Kelola Pengguna
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Atur hak akses admin hanya untuk staf pengelola yang berwenang
        </p>
      </div>

      <AdminSearch
        basePath="/admin/users"
        defaultValue={query}
        placeholder="Cari nama lengkap atau alamat email..."
        label="Cari pengguna"
      />

      {query && users.length > 0 ? (
        <p className="-mt-3 text-xs text-neutral-500">
          {users.length} hasil untuk &ldquo;{query}&rdquo;
          {total !== null && total > users.length ? ` dari ${total} pengguna` : ""}.
        </p>
      ) : total !== null && total > users.length ? (
        <p className="-mt-3 text-xs text-neutral-500">
          Menampilkan {users.length} dari {total} pengguna terbaru.
        </p>
      ) : null}

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {!error && users.length === 0 ? (
        query ? (
          <EmptyState
            title="Tidak ada pengguna yang cocok"
            description={`Pencarian "${query}" tidak menemukan nama atau email yang sesuai.`}
            action={
              <Link
                href="/admin/users"
                className="inline-flex items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
              >
                Hapus Pencarian
              </Link>
            }
          />
        ) : (
          <EmptyState
            title="Belum ada pengguna terdaftar"
            description="Akun mahasiswa akan otomatis muncul di tabel ini setelah registrasi."
          />
        )
      ) : null}

      {users.length > 0 ? (
        <div className="rounded-2xl border border-neutral-200/90 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-xs">
              <thead className="bg-neutral-50 border-b border-neutral-200 text-left font-bold text-neutral-600 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Nama Lengkap</th>
                  <th scope="col" className="px-4 py-3.5">Alamat Email</th>
                  <th scope="col" className="px-4 py-3.5">Tanggal Bergabung</th>
                  <th scope="col" className="px-4 py-3.5">Role / Otoritas</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map((user) => {
                  const isCurrent = user.id === session?.userId;
                  return (
                    <tr key={user.id} className="hover:bg-neutral-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-neutral-900">{user.full_name}</span>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#1f43d6]">
                              <UserCheck className="size-3" />
                              <span>Akun Anda</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-neutral-600 font-mono text-[11px]">
                        {user.email}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-neutral-500 font-medium">
                        {formatDate(user.created_at)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <RoleSelect
                          userId={user.id}
                          role={user.role}
                          disabled={isCurrent}
                        />
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/users/${user.id}/edit`}
                            className="inline-flex items-center rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
                          >
                            Ubah
                          </Link>
                          <ResetPasswordButton id={user.id} name={user.full_name} />
                          {!isCurrent && (
                            <DeleteUserButton id={user.id} name={user.full_name} />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3.5 text-xs text-neutral-600">
        <span className="font-semibold text-neutral-900">Catatan Keamanan:</span> Role akun sendiri terkunci agar akses admin tidak hilang. Reset password mengeluarkan semua sesi pengguna.
      </div>
    </div>
  );
}
