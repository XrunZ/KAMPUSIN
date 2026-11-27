"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";

/** Dialog konfirmasi ya/tidak untuk aksi destruktif; trigger disediakan pemanggil. */
export function ConfirmDialog({
  open,
  title,
  description,
  error,
  pending,
  confirmLabel = "Ya, lanjutkan",
  confirmVariant = "destructive",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  error?: string | null;
  pending?: boolean;
  confirmLabel?: string;
  confirmVariant?: "destructive" | "primary";
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Escape menutup dialog; Tab berputar di dalam dialog agar fokus tidak lolos ke latar (R-32)
  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not(:disabled)",
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    cancelButtonRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      // Kembalikan fokus ke elemen pemicu agar navigasi keyboard tidak melompat ke awal halaman
      returnFocusRef.current?.focus();
      returnFocusRef.current = null;
    };
  }, [open, onCancel]);

  if (!open) return null;

  // Portal ke body: fixed inset-0 bisa rusak jika berada di dalam ancestor ber-transform (drawer mobile)
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="document"
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
      >
        <h2 id="confirm-title" className="text-base font-bold text-slate-900">
          {title}
        </h2>
        <p className="mt-2 text-sm text-muted">{description}</p>
        {error ? (
          <p role="alert" className="mt-2 text-xs font-medium text-danger">
            {error}
          </p>
        ) : null}
        <div className="mt-5 flex justify-end gap-2">
          <Button
            ref={cancelButtonRef}
            type="button"
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={pending}
          >
            Tidak
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            size="sm"
            onClick={onConfirm}
            disabled={pending}
          >
            {pending ? "Memproses…" : confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
