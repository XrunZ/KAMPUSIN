"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";

import { resetUserPasswordAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

/** Dialog reset password akun lain oleh admin; sesi lama target otomatis dicabut. */
export function ResetPasswordButton({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setOpen(false);
    setPassword("");
    setShow(false);
    setError(null);
    setSuccess(null);
  };

  const submit = () => {
    setError(null);
    if (password.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }
    startTransition(async () => {
      const result = await resetUserPasswordAction(id, password);
      if (result.error) {
        setError(result.error);
        return;
      }
      setSuccess(`Password ${name} berhasil direset. Bagikan langsung ke yang bersangkutan.`);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Reset password ${name}`}
        className="inline-flex items-center rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#2f5bff] hover:text-[#2f5bff] transition-colors cursor-pointer"
      >
        <KeyRound className="size-3.5" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only sm:ml-1.5">Reset Password</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-password-title"
          onClick={(event) => {
            if (event.target === event.currentTarget && !pending && !success) close();
          }}
        >
          <div
            role="document"
            className="w-full max-w-sm rounded-[var(--radius-card)] bg-white p-5 border-2 border-[#2f5bff]"
          >
            {success ? (
              <>
                <h2 id="reset-password-title" className="text-base font-bold text-slate-900">
                  Password Direset
                </h2>
                <p className="mt-2 text-sm text-muted">{success}</p>
                <div className="mt-5 flex justify-end">
                  <Button type="button" variant="secondary" size="sm" onClick={close}>
                    Selesai
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h2 id="reset-password-title" className="text-base font-bold text-slate-900">
                  Reset password &quot;{name}&quot;
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Buat password sementara untuk akun ini. Semua sesi login lama akan keluar otomatis.
                </p>
                {error ? (
                  <p role="alert" className="mt-2 text-xs font-medium text-danger">
                    {error}
                  </p>
                ) : null}
                <div className="relative mt-3">
                  <input
                    type={show ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Password baru (min. 8 karakter)"
                    aria-label="Password baru"
                    autoFocus
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-muted focus:border-[#2f5bff] focus:outline-none focus:ring-1 focus:ring-[#2f5bff]"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((prev) => !prev)}
                    aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-[#2f5bff] cursor-pointer"
                  >
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={close} disabled={pending}>
                    Batal
                  </Button>
                  <Button type="button" size="sm" onClick={submit} disabled={pending || password.length < 8}>
                    {pending ? "Memproses…" : "Reset Password"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
