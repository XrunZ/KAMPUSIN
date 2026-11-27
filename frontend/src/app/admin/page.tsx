import type { Metadata } from "next";
import Link from "next/link";
import {
  FileText,
  FileClock,
  Archive,
  Users,
  BookmarkCheck,
  AlertTriangle,
  Plus,
  FolderTree,
} from "lucide-react";

import { Alert } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { AdminStats } from "@/lib/api/types";

export const metadata: Metadata = { title: "Ringkasan Admin" };

export default async function AdminDashboardPage() {
  let stats: AdminStats | null = null;
  let error: string | null = null;

  try {
    stats = (await apiGet<AdminStats>(endpoints.admin.dashboard)).data;
  } catch (caught) {
    error = caught instanceof ApiError ? caught.message : "Statistik gagal dimuat.";
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            Ringkasan Admin
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Pantau isi katalog dan akun pengguna KAMPUSIN
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/opportunities/new"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f43d6] transition-colors"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Tambah Peluang</span>
          </Link>
          <Link
            href="/admin/categories/new"
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors"
          >
            <FolderTree className="size-3.5" aria-hidden="true" />
            <span>Kategori Baru</span>
          </Link>
        </div>
      </div>

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {/* Grid Kartu Metrik Utama: netral warna abu-abu, aksen hanya untuk deadline mendekat (R-29) */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Peluang Terbit */}
          <div className="rounded-2xl border border-neutral-200/90 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Peluang Terbit
              </span>
              <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-neutral-800">
                <FileText className="size-4.5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-neutral-900">
              {stats.published}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Tampil di katalog publik
            </p>
          </div>

          {/* Draf Menunggu Kurasi */}
          <div className="rounded-2xl border border-neutral-200/90 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Draf Belum Rilis
              </span>
              <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-neutral-800">
                <FileClock className="size-4.5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-neutral-900">
              {stats.draft}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Belum dipublikasikan
            </p>
          </div>

          {/* Deadline Mendekat (<= 7 hari): satu-satunya metrik beraksen warna karena butuh atensi */}
          <div className="rounded-2xl border border-neutral-200/90 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Deadline &le; 7 Hari
              </span>
              <div className="flex size-8 items-center justify-center rounded-lg bg-[#fef2f2] text-[#b91c1c]">
                <AlertTriangle className="size-4.5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-[#b91c1c]">
              {stats.upcoming_deadlines}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Tutup dalam 7 hari
            </p>
          </div>

          {/* Total Pengguna */}
          <div className="rounded-2xl border border-neutral-200/90 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Total Akun Pengguna
              </span>
              <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-neutral-800">
                <Users className="size-4.5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-neutral-900">
              {stats.users}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Mahasiswa dan admin
            </p>
          </div>

          {/* Total Bookmark */}
          <div className="rounded-2xl border border-neutral-200/90 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Peluang Disimpan
              </span>
              <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-neutral-800">
                <BookmarkCheck className="size-4.5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-neutral-900">
              {stats.bookmarks}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Bookmark seluruh akun
            </p>
          </div>

          {/* Peluang Diarsipkan */}
          <div className="rounded-2xl border border-neutral-200/90 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Peluang Arsip
              </span>
              <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-neutral-800">
                <Archive className="size-4.5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-neutral-900">
              {stats.archived}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Disembunyikan dari katalog
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
