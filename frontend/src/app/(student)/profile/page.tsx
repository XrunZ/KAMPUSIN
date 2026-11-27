import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Lock, UserRound } from "lucide-react";

import { ProfileForm } from "@/components/features/profile-form";
import { ChangePasswordForm } from "@/components/features/change-password-form";
import { Alert } from "@/components/ui/state";
import { ApiError, apiGet } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Category, Profile } from "@/lib/api/types";

export const metadata: Metadata = { title: "Profil Pengguna" };

export default async function ProfilePage() {
  let profile: Profile | null = null;
  let categories: Category[] = [];
  let error: string | null = null;

  try {
    const [profileResult, categoryResult] = await Promise.all([
      apiGet<Profile>(endpoints.profile),
      apiGet<Category[]>(endpoints.categories),
    ]);
    profile = profileResult.data;
    categories = categoryResult.data;
  } catch (caught) {
    // Profil 404 berarti sesi mengacu pada akun yang sudah tidak ada —
    // paksa login ulang alih-alih menampilkan halaman setengah rusak.
    if (caught instanceof ApiError && (caught.status === 401 || caught.status === 404)) {
      redirect("/login");
    }
    error =
      caught instanceof ApiError ? caught.message : "Profil gagal dimuat.";
  }

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "M";

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
          Pengaturan Profil
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Kelola informasi akademik, preferensi minat, dan keamanan akun
        </p>
      </div>

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {profile && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Kartu identitas, sticky agar tetap terlihat saat formulir panjang */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center lg:sticky lg:top-24">
              <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-[#2f5bff] text-2xl font-bold text-white ring-4 ring-blue-100">
                {initials}
              </div>
              <h2 className="text-base font-bold text-neutral-900 truncate">{profile.full_name}</h2>
              <p className="text-xs text-neutral-500 truncate mt-0.5">{profile.email}</p>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <span className="rounded-full bg-[#2f5bff] px-3.5 py-1 text-xs font-medium text-white">
                  {profile.role === "admin" ? "Administrator" : "Mahasiswa"}
                </span>
                {profile.study_program && (
                  <span className="rounded-full bg-neutral-100 border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-700">
                    {profile.study_program}
                  </span>
                )}
              </div>

              {profile.bio && (
                <p className="mt-5 text-xs text-neutral-600 border-t border-neutral-100 pt-4 text-left leading-relaxed">
                  &ldquo;{profile.bio}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Formulir profil & keamanan */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-1">
                <div className="size-9 rounded-xl bg-blue-50 text-[#2f5bff] flex items-center justify-center shrink-0">
                  <UserRound className="size-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-bold leading-tight text-neutral-900">
                    Informasi Diri &amp; Minat
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Dipakai untuk menyaring rekomendasi peluang
                  </p>
                </div>
              </div>
              <div className="mt-6 border-t border-neutral-100 pt-6">
                <ProfileForm profile={profile} categories={categories} />
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-1">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <Lock className="size-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-bold leading-tight text-neutral-900">
                    Pengaturan Password
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Perbarui kata sandi secara berkala untuk menjaga keamanan akun
                  </p>
                </div>
              </div>
              <div className="mt-6 border-t border-neutral-100 pt-6">
                <ChangePasswordForm />
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
