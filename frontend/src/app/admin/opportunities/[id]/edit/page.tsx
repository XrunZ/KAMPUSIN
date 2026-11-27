import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OpportunityForm } from "@/components/features/opportunity-form";
import { PageHeader } from "@/components/features/page-header";
import { Alert } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Category, Opportunity } from "@/lib/api/types";

export const metadata: Metadata = { title: "Ubah peluang" };

export default async function EditOpportunityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let opportunity: Opportunity | null = null;
  let categories: Category[] = [];
  let error: string | null = null;

  try {
    const [detail, categoryList] = await Promise.all([
      apiGet<Opportunity>(endpoints.opportunities(id)),
      apiGet<Category[]>(endpoints.categories),
    ]);
    opportunity = detail.data;
    categories = categoryList.data;
  } catch (caught) {
    if (caught instanceof ApiError && caught.status === 404) notFound();
    error = caught instanceof ApiError ? caught.message : "Data gagal dimuat.";
  }

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/opportunities"
        className="mb-4 inline-block text-xs font-medium text-neutral-500 hover:text-[#2f5bff] transition-colors"
      >
        ← Kembali ke daftar
      </Link>
      <PageHeader title="Ubah peluang" description={opportunity?.title} />
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {opportunity ? (
        <OpportunityForm categories={categories} opportunity={opportunity} />
      ) : null}
    </div>
  );
}
