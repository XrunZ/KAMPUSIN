import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Category } from "@/lib/api/types";
import { Alert, EmptyState } from "@/components/ui/state";
import { DeleteCategoryButton } from "./delete-category-button";

export const metadata: Metadata = {
  title: "Kelola Kategori",
};

export default async function AdminCategoriesPage() {
  let categories: Category[] = [];
  let error: string | null = null;

  try {
    categories = (await apiGet<Category[]>(endpoints.categories)).data;
  } catch {
    error = "Daftar kategori gagal dimuat.";
  }

  return (
    <div className="flex flex-col gap-8 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 leading-tight sm:text-3xl">
            Kategori Peluang
          </h1>
          <p className="mt-0.5 text-xs text-neutral-500">
            Kelola kategori yang tersedia pada katalog peluang mahasiswa
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Tambah Kategori
        </Link>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      {!error && categories.length === 0 && (
        <EmptyState
          title="Belum ada kategori"
          description="Tambahkan kategori pertama agar peluang bisa dikurasi dan difilter di eksplorasi."
          action={
            <Link
              href="/admin/categories/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Kategori
            </Link>
          }
        />
      )}

      {categories.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50">
                <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  Kode
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  Nama
                </th>
                <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-mono text-xs font-medium text-neutral-700 bg-slate-100 rounded-lg px-2 py-1">
                      {cat.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-neutral-900">
                    {cat.name}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/categories/${cat.id}/edit`}
                        className="inline-flex items-center rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
                      >
                        Ubah
                      </Link>
                      <DeleteCategoryButton id={cat.id} name={cat.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
