"use client";

import { useActionState } from "react";

import { saveOpportunityAction, type OpportunityState } from "@/app/admin/actions";
import { Alert } from "@/components/ui/state";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import type { Category, Opportunity } from "@/lib/api/types";
import { toDateTimeInput } from "@/lib/utils/format";

const initialState: OpportunityState = {};

export function OpportunityForm({
  categories,
  opportunity,
}: {
  categories: Category[];
  opportunity?: Opportunity;
}) {
  const [state, formAction, pending] = useActionState(
    saveOpportunityAction,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      {opportunity ? <input type="hidden" name="id" value={opportunity.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kategori" htmlFor="category" error={state.fields?.category}>
          <Select
            id="category"
            name="category"
            defaultValue={opportunity?.category_code ?? ""}
            required
          >
            <option value="" disabled>
              Pilih kategori
            </option>
            {categories.map((category) => (
              <option key={category.code} value={category.code}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Status" htmlFor="status" error={state.fields?.status}>
          <Select id="status" name="status" defaultValue={opportunity?.status ?? "draft"}>
            <option value="draft">Draf</option>
            <option value="published">Terbit</option>
            <option value="archived">Arsip</option>
          </Select>
        </Field>
      </div>

      <Field label="Judul" htmlFor="title" error={state.fields?.title}>
        <Input
          id="title"
          name="title"
          defaultValue={opportunity?.title ?? ""}
          placeholder="Nama kegiatan atau peluang"
          required
        />
      </Field>

      <Field label="Ringkasan" htmlFor="summary" error={state.fields?.summary}>
        <Input
          id="summary"
          name="summary"
          defaultValue={opportunity?.summary ?? ""}
          placeholder="Satu kalimat yang menjelaskan peluang ini"
          required
        />
      </Field>

      <Field
        label="Deskripsi"
        htmlFor="description"
        error={state.fields?.description}
        hint="Mendukung format Markdown untuk teks tebal, daftar, dan tautan."
      >
        <Textarea
          id="description"
          name="description"
          defaultValue={opportunity?.description ?? ""}
          placeholder="Persyaratan, agenda, dan informasi penting lainnya"
          required
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Penyelenggara"
          htmlFor="organizer_name"
          error={state.fields?.organizer_name}
        >
          <Input
            id="organizer_name"
            name="organizer_name"
            defaultValue={opportunity?.organizer_name ?? ""}
            required
          />
        </Field>

        <Field label="Lokasi" htmlFor="location" error={state.fields?.location}>
          <Input
            id="location"
            name="location"
            defaultValue={opportunity?.location ?? ""}
            placeholder="Contoh: Auditorium Kampus A"
          />
        </Field>

        <Field
          label="Mulai"
          htmlFor="start_at"
          error={state.fields?.start_at}
          hint="Waktu Indonesia Barat (WIB)."
        >
          <Input
            id="start_at"
            name="start_at"
            type="datetime-local"
            defaultValue={toDateTimeInput(opportunity?.start_at)}
          />
        </Field>

        <Field
          label="Deadline"
          htmlFor="deadline_at"
          error={state.fields?.deadline_at}
          hint="Waktu Indonesia Barat (WIB)."
        >
          <Input
            id="deadline_at"
            name="deadline_at"
            type="datetime-local"
            defaultValue={toDateTimeInput(opportunity?.deadline_at)}
          />
        </Field>
      </div>

      <Field
        label="Tautan pendaftaran"
        htmlFor="registration_url"
        error={state.fields?.registration_url}
      >
        <Input
          id="registration_url"
          name="registration_url"
          type="url"
          defaultValue={opportunity?.registration_url ?? ""}
          placeholder="https://"
        />
      </Field>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : opportunity ? "Simpan perubahan" : "Buat peluang"}
        </Button>
      </div>
    </form>
  );
}
