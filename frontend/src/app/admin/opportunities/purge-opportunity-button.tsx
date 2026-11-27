"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";

import { purgeOpportunityAction } from "@/app/admin/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

/** Hapus permanen peluang dari database; bookmark pengguna terkait ikut terhapus. */
export function PurgeOpportunityButton({
  id,
  title,
  status,
}: {
  id: string;
  title: string;
  status: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const description =
    status === "archived"
      ? "Peluang akan dihapus selamanya dari database beserta seluruh bookmark pengguna yang menyimpannya. Aksi ini tidak dapat dibatalkan."
      : "Peluang masih aktif/tersedia di eksplorasi mahasiswa. Menghapus berarti menghilangkannya selamanya dari database beserta seluruh bookmark pengguna yang menyimpannya. Jika hanya ingin menyembunyikan, gunakan Arsipkan. Aksi ini tidak dapat dibatalkan.";

  const handlePurge = () => {
    setError(null);
    startTransition(async () => {
      const result = await purgeOpportunityAction(id);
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
        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
      >
        <Trash2 className="size-3" aria-hidden="true" />
        <span>Hapus</span>
      </button>

      <ConfirmDialog
        open={open}
        title={`Hapus permanen "${title}"?`}
        description={description}
        confirmLabel="Ya, Hapus Permanen"
        pending={pending}
        error={error}
        onCancel={() => setOpen(false)}
        onConfirm={handlePurge}
      />
    </>
  );
}
