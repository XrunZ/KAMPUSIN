import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Category } from "@/lib/api/types";
import { CategoryForm } from "../../category-form";

export const metadata: Metadata = {
  title: "Edit Kategori",
};

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let category: Category | null = null;
  try {
    category = (await apiGet<Category>(`${endpoints.categories}/${id}`)).data;
  } catch {
    try {
      const list = (await apiGet<Category[]>(endpoints.categories)).data;
      category = list.find((c) => c.id === id) ?? null;
    } catch {
      // notFound di bawah
    }
  }

  if (!category) notFound();

  return (
    <div className="flex flex-col gap-6 pb-12 max-w-lg">
      <div>
        <Link
          href="/admin/categories"
          className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-[#2f5bff] transition-colors mb-3"
        >
          <ChevronLeft className="size-3.5" />
          Semua Kategori
        </Link>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
          Edit Kategori
        </h1>
        <p className="mt-0.5 text-xs text-neutral-500">
          Perubahan kode kategori akan mempengaruhi filter dan tampilan badge peluang
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <CategoryForm
          categoryId={category.id}
          defaultCode={category.code}
          defaultName={category.name}
        />
      </div>
    </div>
  );
}
