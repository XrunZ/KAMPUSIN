"use client";

import { useActionState } from "react";

import { updateUserAction, type UserState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/state";

const initial: UserState = {};

export function UserForm({
  userId,
  defaultFullName,
  defaultEmail,
}: {
  userId: string;
  defaultFullName: string;
  defaultEmail: string;
}) {
  const [state, action, pending] = useActionState(updateUserAction, initial);

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={userId} />

      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}

      <Field
        label="Nama lengkap"
        htmlFor="full_name"
        error={state.fields?.full_name}
      >
        <Input
          id="full_name"
          name="full_name"
          type="text"
          defaultValue={defaultFullName}
          required
          minLength={3}
          placeholder="Nama lengkap pengguna"
        />
      </Field>

      <Field
        label="Alamat email"
        htmlFor="email"
        error={state.fields?.email}
        hint="Email dipakai untuk login. Jika diganti, pengguna harus memakai email baru."
      >
        <Input
          id="email"
          name="email"
          type="email"
          defaultValue={defaultEmail}
          required
          placeholder="nama@kampus.ac.id"
          className="font-mono"
        />
      </Field>

      <Button type="submit" size="md" disabled={pending} className="self-start">
        {pending ? "Menyimpan…" : "Simpan Perubahan"}
      </Button>
    </form>
  );
}
