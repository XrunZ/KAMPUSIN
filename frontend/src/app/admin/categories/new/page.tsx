import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CategoryForm } from "../category-form";

export const metadata: Metadata = {
  title: "Tambah Kategori",
};

export default function NewCategoryPage() {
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
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 leading-tight sm:text-3xl">
          Tambah Kategori Baru
        </h1>
        <p className="mt-0.5 text-xs text-neutral-500">
          Kategori baru akan tersedia sebagai filter dan tag pada katalog peluang
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <CategoryForm />
      </div>
    </div>
  );
}
