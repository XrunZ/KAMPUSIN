"use client";

import { useActionState, useState } from "react";

import { updateProfileAction, type ProfileState } from "@/app/actions/profile";
import { Alert } from "@/components/ui/state";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import type { Category, Profile } from "@/lib/api/types";

const initialState: ProfileState = {};

export function ProfileForm({
  profile,
  categories,
}: {
  profile: Profile;
  categories: Category[];
}) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialState,
  );

  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    profile.interests || [],
  );

  const handleInterestToggle = (code: string) => {
    setSelectedInterests((prev) => {
      if (prev.includes(code)) {
        return prev.filter((c) => c !== code);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, code];
    });
  };

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      {state.ok ? <Alert tone="success">Profil berhasil disimpan.</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama lengkap" htmlFor="full_name" error={state.fields?.full_name}>
          <Input
            id="full_name"
            name="full_name"
            defaultValue={profile.full_name}
            aria-invalid={Boolean(state.fields?.full_name)}
            required
          />
        </Field>

        <Field label="Email" htmlFor="email" hint="Email tidak dapat diubah.">
          <Input id="email" name="email" defaultValue={profile.email} disabled />
        </Field>

        <Field
          label="Program studi"
          htmlFor="study_program"
          error={state.fields?.study_program}
        >
          <Input
            id="study_program"
            name="study_program"
            defaultValue={profile.study_program}
            placeholder="Contoh: Sistem Informasi"
          />
        </Field>

        <Field label="Semester" htmlFor="semester" error={state.fields?.semester}>
          <Select id="semester" name="semester" defaultValue={String(profile.semester)}>
            <option value="0">Belum diisi</option>
            {Array.from({ length: 14 }).map((_, index) => (
              <option key={index + 1} value={index + 1}>
                Semester {index + 1}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field
        label="Bio singkat"
        htmlFor="bio"
        hint="Maksimal 500 karakter."
        error={state.fields?.bio}
      >
        <Textarea
          id="bio"
          name="bio"
          defaultValue={profile.bio ?? ""}
          placeholder="Ceritakan minat dan tujuanmu di kampus."
        />
      </Field>

      <fieldset className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <legend className="text-sm font-semibold text-slate-900">
            Kategori minat ({selectedInterests.length}/4)
          </legend>
          {selectedInterests.length >= 4 && (
            <span className="text-[11px] font-medium text-amber-600">
              Maksimal 4 kategori tercapai
            </span>
          )}
        </div>
        <p className="text-xs text-muted">
          Pilih maksimal 4 kategori. Rekomendasi peluang mengikuti pilihan ini.
        </p>
        <div className="mt-1 grid gap-2 sm:grid-cols-2">
          {categories.map((category) => {
            const isChecked = selectedInterests.includes(category.code);
            const isDisabled = !isChecked && selectedInterests.length >= 4;
            return (
              <label
                key={category.code}
                className={`flex items-center gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-sm transition-colors cursor-pointer select-none ${
                  isChecked
                    ? "border-[#2f5bff] bg-blue-50 text-[#2f5bff] font-medium"
                    : isDisabled
                      ? "border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed"
                      : "border-line text-slate-900 hover:border-[#2f5bff]/50"
                }`}
              >
                <input
                  type="checkbox"
                  name="interests"
                  value={category.code}
                  checked={isChecked}
                  disabled={isDisabled}
                  onChange={() => handleInterestToggle(category.code)}
                  className="size-4 accent-[var(--color-brand)] disabled:cursor-not-allowed"
                />
                {category.name}
              </label>
            );
          })}
        </div>
        {state.fields?.interests ? (
          <p className="text-xs font-medium text-danger">{state.fields.interests}</p>
        ) : null}
      </fieldset>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan perubahan"}
        </Button>
      </div>
    </form>
  );
}
