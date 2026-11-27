"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Check,
  KeyRound,
} from "lucide-react";

import { changePasswordAction, type PasswordState } from "@/app/actions/profile";
import { Alert } from "@/components/ui/state";
import { cn } from "@/lib/utils/cn";

const initialState: PasswordState = {};

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(
    changePasswordAction,
    initialState,
  );

  const formRef = useRef<HTMLFormElement>(null);

  // Toggle visibility password masing-masing field
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // State untuk real-time feedback kriteria
  const [newPasswordVal, setNewPasswordVal] = useState("");
  const [confirmPasswordVal, setConfirmPasswordVal] = useState("");

  const isMinLength = newPasswordVal.length >= 8;
  const isMatch =
    newPasswordVal.length > 0 &&
    confirmPasswordVal.length > 0 &&
    newPasswordVal === confirmPasswordVal;

  // Reset form dan state ketika berhasil diperbarui
  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setNewPasswordVal("");
      setConfirmPasswordVal("");
      setShowOld(false);
      setShowNew(false);
      setShowConfirm(false);
    }
  }, [state.ok]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-6"
      noValidate
    >
      {state.ok ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-blue-300 bg-blue-50/90 p-4 text-blue-900"
        >
          <CheckCircle2
            className="size-5 shrink-0 text-blue-700 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold">Kata sandi berhasil diperbarui</p>
            <p className="text-xs text-blue-800 mt-0.5">
              Gunakan kata sandi baru untuk sesi masuk berikutnya.
            </p>
          </div>
        </div>
      ) : null}

      {state.error && !state.ok ? (
        <Alert tone="danger">{state.error}</Alert>
      ) : null}

      {/* Field: Kata Sandi Saat Ini */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="old_password"
          className="text-xs font-bold uppercase tracking-wider text-neutral-700"
        >
          Kata sandi saat ini <span className="text-[#b91c1c]">*</span>
        </label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
            <KeyRound className="size-4" aria-hidden="true" />
          </div>
          <input
            id="old_password"
            name="old_password"
            type={showOld ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Masukkan kata sandi yang aktif saat ini"
            aria-invalid={Boolean(state.fields?.old_password)}
            aria-describedby={
              state.fields?.old_password ? "old_password-error" : undefined
            }
            className={cn(
              "w-full rounded-xl border bg-white pl-10 pr-11 py-3 text-sm text-slate-900 placeholder:text-neutral-400 transition-colors focus:outline-none",
              state.fields?.old_password
                ? "border-[#b91c1c] focus:border-[#b91c1c] focus:ring-1 focus:ring-[#b91c1c]"
                : "border-slate-300 focus:border-[#2f5bff] focus:ring-1 focus:ring-[#2f5bff]",
            )}
          />
          <button
            type="button"
            onClick={() => setShowOld((prev) => !prev)}
            aria-label={showOld ? "Sembunyikan kata sandi saat ini" : "Lihat kata sandi saat ini"}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
          >
            {showOld ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {state.fields?.old_password ? (
          <p id="old_password-error" className="text-xs font-medium text-[#b91c1c] mt-0.5">
            {state.fields.old_password}
          </p>
        ) : null}
      </div>

      {/* Grid: Kata Sandi Baru & Konfirmasi */}
      <div className="grid gap-5 sm:grid-cols-2">
        {/* Field: Kata Sandi Baru */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="new_password"
            className="text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            Kata sandi baru <span className="text-[#b91c1c]">*</span>
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
              <Lock className="size-4" aria-hidden="true" />
            </div>
            <input
              id="new_password"
              name="new_password"
              type={showNew ? "text" : "password"}
              required
              minLength={8}
              value={newPasswordVal}
              onChange={(e) => setNewPasswordVal(e.target.value)}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              aria-invalid={Boolean(state.fields?.new_password)}
              aria-describedby={
                state.fields?.new_password ? "new_password-error" : undefined
              }
              className={cn(
                "w-full rounded-xl border bg-white pl-10 pr-11 py-3 text-sm text-slate-900 placeholder:text-neutral-400 transition-colors focus:outline-none",
                state.fields?.new_password
                  ? "border-[#b91c1c] focus:border-[#b91c1c] focus:ring-1 focus:ring-[#b91c1c]"
                  : "border-slate-300 focus:border-[#2f5bff] focus:ring-1 focus:ring-[#2f5bff]",
              )}
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? "Sembunyikan kata sandi baru" : "Lihat kata sandi baru"}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              {showNew ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {state.fields?.new_password ? (
            <p id="new_password-error" className="text-xs font-medium text-[#b91c1c] mt-0.5">
              {state.fields.new_password}
            </p>
          ) : null}
        </div>

        {/* Field: Konfirmasi Kata Sandi Baru */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="confirm_password"
            className="text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            Konfirmasi kata sandi baru <span className="text-[#b91c1c]">*</span>
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
            <input
              id="confirm_password"
              name="confirm_password"
              type={showConfirm ? "text" : "password"}
              required
              minLength={8}
              value={confirmPasswordVal}
              onChange={(e) => setConfirmPasswordVal(e.target.value)}
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
              aria-invalid={Boolean(state.fields?.confirm_password)}
              aria-describedby={
                state.fields?.confirm_password ? "confirm_password-error" : undefined
              }
              className={cn(
                "w-full rounded-xl border bg-white pl-10 pr-11 py-3 text-sm text-slate-900 placeholder:text-neutral-400 transition-colors focus:outline-none",
                state.fields?.confirm_password
                  ? "border-[#b91c1c] focus:border-[#b91c1c] focus:ring-1 focus:ring-[#b91c1c]"
                  : "border-slate-300 focus:border-[#2f5bff] focus:ring-1 focus:ring-[#2f5bff]",
              )}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={
                showConfirm
                  ? "Sembunyikan konfirmasi kata sandi"
                  : "Lihat konfirmasi kata sandi"
              }
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              {showConfirm ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {state.fields?.confirm_password ? (
            <p id="confirm_password-error" className="text-xs font-medium text-[#b91c1c] mt-0.5">
              {state.fields.confirm_password}
            </p>
          ) : null}
        </div>
      </div>

      {/* Indikator Checklist Kriteria */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
        <p className="text-xs font-semibold text-neutral-800 mb-2">
          Ketentuan kata sandi:
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-6 text-xs">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "flex size-4.5 shrink-0 items-center justify-center rounded-full text-[10px]",
                isMinLength
                  ? "bg-[#2f5bff] text-white"
                  : "bg-neutral-200 text-neutral-600",
              )}
            >
              {isMinLength ? <Check className="size-3" /> : "1"}
            </span>
            <span
              className={cn(
                isMinLength ? "font-medium text-blue-800" : "text-neutral-600",
              )}
            >
              Minimal 8 karakter
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "flex size-4.5 shrink-0 items-center justify-center rounded-full text-[10px]",
                isMatch
                  ? "bg-[#2f5bff] text-white"
                  : "bg-neutral-200 text-neutral-600",
              )}
            >
              {isMatch ? <Check className="size-3" /> : "2"}
            </span>
            <span
              className={cn(
                isMatch ? "font-medium text-blue-800" : "text-neutral-600",
              )}
            >
              Konfirmasi kata sandi cocok
            </span>
          </div>
        </div>
      </div>

      {/* Tombol Aksi Submit */}
      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-neutral-500">
          Semua sesi aktif lainnya akan tetap terotorisasi.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800 active:scale-[0.99] transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Lock className="size-4" aria-hidden="true" />
          <span>{pending ? "Memproses…" : "Perbarui Kata Sandi"}</span>
        </button>
      </div>
    </form>
  );
}
