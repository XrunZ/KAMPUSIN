import type { Metadata } from "next";
import Link from "next/link";
import { Plus, ExternalLink, Edit2 } from "lucide-react";

import { archiveOpportunityAction } from "@/app/admin/actions";
import { AdminSearch } from "@/components/features/admin-search";
import { StatusBadge, CategoryBadge } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Alert, EmptyState } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Opportunity, PaginationMeta } from "@/lib/api/types";
import { formatDate } from "@/lib/utils/format";
import { PurgeOpportunityButton } from "./purge-opportunity-button";

export const metadata: Metadata = { title: "Kelola Peluang" };

export default async function AdminOpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  let items: Opportunity[] = [];
  let total: number | null = null;
  let error: string | null = null;

  const search = new URLSearchParams({
    status: "all",
    limit: "50",
    sort: "newest",
  });
  if (query) search.set("q", query);

  try {
    const res = await apiGet<Opportunity[]>(
      `${endpoints.opportunities()}?${search.toString()}`,
    );
    items = res.data;
    total = (res.meta as PaginationMeta | undefined)?.total ?? null;
  } catch (caught) {
    error = caught instanceof ApiError ? caught.message : "Data peluang gagal dimuat.";
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            Katalog Peluang
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Tambah kurasi baru, ubah rincian persyaratan, atau arsipkan peluang kadaluarsa
          </p>
        </div>
        <Link
          href="/admin/opportunities/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors self-start sm:self-auto"
        >
          <Plus className="size-4" />
          <span>Tambah Peluang Baru</span>
        </Link>
      </div>

      <AdminSearch
        basePath="/admin/opportunities"
        defaultValue={query}
        placeholder="Cari judul, penyelenggara, atau ringkasan..."
        label="Cari peluang"
      />

      {query && items.length > 0 ? (
        <p className="-mt-3 text-xs text-neutral-500">
          {items.length} hasil untuk &ldquo;{query}&rdquo;
          {total !== null && total > items.length ? ` dari ${total} peluang` : ""}.
        </p>
      ) : total !== null && total > items.length ? (
        <p className="-mt-3 text-xs text-neutral-500">
          Menampilkan {items.length} dari {total} peluang terbaru.
        </p>
      ) : null}

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {!error && items.length === 0 ? (
        query ? (
          <EmptyState
            title="Tidak ada peluang yang cocok"
            description={`Pencarian "${query}" tidak menemukan judul, penyelenggara, atau ringkasan yang sesuai.`}
            action={
              <Link
                href="/admin/opportunities"
                className="inline-flex items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
              >
                Hapus Pencarian
              </Link>
            }
          />
        ) : (
          <EmptyState
            title="Belum ada peluang terdaftar"
            description="Mulai publikasikan kurasi lomba atau beasiswa pertama untuk mahasiswa."
            action={
              <Link
                href="/admin/opportunities/new"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors"
              >
                <Plus className="size-3.5" />
                <span>Tambah Peluang</span>
              </Link>
            }
          />
        )
      ) : null}

      {items.length > 0 ? (
        <div className="rounded-2xl border border-neutral-200/90 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-xs">
              <thead className="bg-neutral-50 border-b border-neutral-200 text-left font-bold text-neutral-600 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Informasi Peluang</th>
                  <th scope="col" className="px-4 py-3.5">Kategori</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5">Batas Pendaftaran</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div>
                        <Link
                          href={`/opportunities/${item.id}`}
                          className="font-bold text-neutral-900 hover:text-[#2f5bff] transition-colors flex items-center gap-1"
                        >
                          <span>{item.title}</span>
                          <ExternalLink className="size-3 text-neutral-500" />
                        </Link>
                        <p className="mt-0.5 text-neutral-500 font-medium">
                          {item.organizer_name}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <CategoryBadge code={item.category_code} label={item.category_name} />
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-neutral-700 font-medium">
                      {formatDate(item.deadline_at)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/opportunities/${item.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
                        >
                          <Edit2 className="size-3" />
                          <span>Ubah</span>
                        </Link>
                        {item.status !== "archived" && (
                          <ConfirmButton
                            action={archiveOpportunityAction.bind(null, item.id)}
                            label="Arsipkan"
                            title="Arsipkan peluang ini?"
                            description="Peluang akan disembunyikan dari halaman eksplorasi mahasiswa namun datanya tetap tersimpan."
                            confirmLabel="Ya, Arsipkan"
                            variant="secondary"
                          />
                        )}
                        <PurgeOpportunityButton
                          id={item.id}
                          title={item.title}
                          status={item.status}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
