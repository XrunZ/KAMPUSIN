"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

/** Tombol trigger + dialog konfirmasi untuk aksi destruktif (server action). */
export function ConfirmButton({
  action,
  label,
  title,
  description,
  confirmLabel = "Ya, lanjutkan",
  variant = "destructive",
}: {
  action: () => Promise<void>;
  label: string;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: "destructive" | "secondary";
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirm() {
    setError(null);
    startTransition(async () => {
      try {
        await action();
        setOpen(false);
      } catch {
        setError("Aksi gagal dijalankan. Coba lagi.");
      }
    });
  }

  return (
    <>
      <Button type="button" variant={variant} size="sm" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <ConfirmDialog
        open={open}
        title={title}
        description={description}
        error={error}
        pending={pending}
        confirmLabel={confirmLabel}
        confirmVariant={variant === "destructive" ? "destructive" : "primary"}
        onCancel={() => setOpen(false)}
        onConfirm={confirm}
      />
    </>
  );
}
