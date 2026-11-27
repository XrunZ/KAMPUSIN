"use client";

import { useState, useTransition } from "react";
import { LogOut } from "lucide-react";

import { logoutAction } from "@/app/(auth)/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const confirmLogout = () => startTransition(() => logoutAction());

  if (compact) {
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Keluar dari akun"
          aria-label="Keluar dari akun"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="size-4" aria-hidden="true" />
        </button>
        <ConfirmDialog
          open={open}
          title="Keluar dari akun?"
          description="Sesi kamu akan diakhiri dan kembali ke halaman masuk."
          pending={pending}
          confirmLabel="Ya, keluar"
          onCancel={() => setOpen(false)}
          onConfirm={confirmLogout}
        />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
      >
        <LogOut className="size-3.5" aria-hidden="true" />
        <span>Keluar Akun</span>
      </button>
      <ConfirmDialog
        open={open}
        title="Keluar dari akun?"
        description="Sesi kamu akan diakhiri dan kembali ke halaman masuk."
        pending={pending}
        confirmLabel="Ya, keluar"
        onCancel={() => setOpen(false)}
        onConfirm={confirmLogout}
      />
    </>
  );
}
