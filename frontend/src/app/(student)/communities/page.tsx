import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { OpportunityCard } from "@/components/features/opportunity-card";
import { Alert, EmptyState } from "@/components/ui/state";
import { apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Opportunity } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Komunitas & Organisasi",
  description:
    "Temukan UKM, himpunan mahasiswa, dan organisasi kampus yang membuka rekrutmen di KAMPUSIN.",
};

export default async function CommunitiesPage() {
  let items: Opportunity[] = [];
  let error: string | null = null;

  try {
    const res = await apiGet<Opportunity[]>(
      `${endpoints.opportunities()}?category=organization&limit=12&sort=newest`,
    );
    items = res.data;
  } catch {
    error = "Data komunitas gagal dimuat. Coba muat ulang halaman.";
  }

  return (
    <div className="flex flex-col gap-8 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
          Komunitas &amp; Organisasi Mahasiswa
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          UKM, himpunan, dan organisasi kampus yang membuka pendaftaran anggota baru
        </p>
      </div>

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {!error && items.length === 0 ? (
        <EmptyState
          title="Belum ada organisasi terdaftar"
          description="Admin belum menambahkan data UKM atau organisasi. Periksa kembali nanti atau jelajahi kategori lain."
          action={
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2f5bff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors"
            >
              Jelajahi Semua Peluang
              <ArrowRight className="size-3.5" />
            </Link>
          }
        />
      ) : null}

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <OpportunityCard key={item.id} opportunity={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
