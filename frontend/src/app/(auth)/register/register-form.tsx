"use client";

import Link from "next/link";
import { useActionState } from "react";

import { registerAction, type AuthState } from "@/app/(auth)/actions";
import { Alert } from "@/components/ui/state";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

const initialState: AuthState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}

      <Field label="Nama lengkap" htmlFor="full_name" error={state.fields?.full_name}>
        <Input
          id="full_name"
          name="full_name"
          autoComplete="name"
          placeholder="Nama sesuai KTM"
          aria-invalid={Boolean(state.fields?.full_name)}
          required
        />
      </Field>

      <Field label="Email" htmlFor="email" error={state.fields?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@kampus.ac.id"
          aria-invalid={Boolean(state.fields?.email)}
          required
        />
      </Field>

      <Field
        label="Password"
        htmlFor="password"
        hint="Minimal 8 karakter."
        error={state.fields?.password}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(state.fields?.password)}
          required
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Mendaftar…" : "Buat akun"}
      </Button>

      <p className="text-center text-sm text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-[#2f5bff] hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
