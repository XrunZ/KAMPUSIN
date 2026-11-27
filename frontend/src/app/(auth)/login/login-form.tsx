"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction, type AuthState } from "@/app/(auth)/actions";
import { Alert } from "@/components/ui/state";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

const initialState: AuthState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}

      <input type="hidden" name="next" value={next} />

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

      <Field label="Password" htmlFor="password" error={state.fields?.password}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Minimal 8 karakter"
          aria-invalid={Boolean(state.fields?.password)}
          required
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Memproses…" : "Masuk"}
      </Button>

      <p className="text-center text-sm text-muted">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-[#2f5bff] hover:underline">
          Daftar sekarang
        </Link>
      </p>
    </form>
  );
}
