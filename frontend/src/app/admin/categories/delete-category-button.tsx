"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";

import { deleteCategoryAction } from "../actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

/** Hapus kategori dengan dialog konfirmasi Ya/Tidak (bukan confirm() native). */
export function DeleteCategoryButton({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      const result = await deleteCategoryAction(id);
      if (result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        Hapus
      </button>

      <ConfirmDialog
        open={open}
        title={`Hapus kategori "${name}"?`}
        description="Kategori yang masih dipakai peluang atau minat pengguna tidak dapat dihapus."
        confirmLabel="Ya, hapus"
        pending={pending}
        error={error}
        onCancel={() => setOpen(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
