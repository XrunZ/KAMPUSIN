"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/state";
import { saveCategoryAction, type CategoryState } from "../actions";

const initial: CategoryState = {};

export function CategoryForm({
  defaultCode = "",
  defaultName = "",
  categoryId = "",
}: {
  defaultCode?: string;
  defaultName?: string;
  categoryId?: string;
}) {
  const [state, action, pending] = useActionState(saveCategoryAction, initial);
  const isEdit = Boolean(categoryId);

  return (
    <form action={action} className="flex flex-col gap-4">
      {categoryId && <input type="hidden" name="id" value={categoryId} />}

      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}

      <Field
        label="Kode kategori"
        htmlFor="code"
        error={state.fields?.code}
        hint="Huruf kecil, angka, underscore, atau dash. Dipakai sebagai identitas internal."
      >
        <Input
          id="code"
          name="code"
          type="text"
          defaultValue={defaultCode}
          required
          placeholder="competition"
          pattern="[a-z0-9_\-]+"
          title="Huruf kecil, angka, underscore, atau dash"
          className="font-mono"
        />
      </Field>

      <Field
        label="Nama kategori"
        htmlFor="name"
        error={state.fields?.name}
      >
        <Input
          id="name"
          name="name"
          type="text"
          defaultValue={defaultName}
          required
          placeholder="Lomba & Kompetisi"
        />
      </Field>

      <Button type="submit" size="md" disabled={pending} className="self-start">
        {pending ? "Menyimpan…" : isEdit ? "Simpan Perubahan" : "Tambah Kategori"}
      </Button>
    </form>
  );
}
