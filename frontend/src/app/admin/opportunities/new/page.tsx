import type { Metadata } from "next";
import Link from "next/link";

import { OpportunityForm } from "@/components/features/opportunity-form";
import { PageHeader } from "@/components/features/page-header";
import { Alert } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Category } from "@/lib/api/types";

export const metadata: Metadata = { title: "Tambah peluang" };

export default async function NewOpportunityPage() {
  let categories: Category[] = [];
  let error: string | null = null;

  try {
    categories = (await apiGet<Category[]>(endpoints.categories)).data;
  } catch (caught) {
    error = caught instanceof ApiError ? caught.message : "Kategori gagal dimuat.";
  }

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/opportunities"
        className="mb-4 inline-block text-xs font-medium text-neutral-500 hover:text-[#2f5bff] transition-colors"
      >
        ← Kembali ke daftar
      </Link>
      <PageHeader
        title="Tambah peluang"
        description="Isi informasi peluang secara lengkap agar mudah dipahami mahasiswa."
      />
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {!error ? <OpportunityForm categories={categories} /> : null}
    </div>
  );
}
