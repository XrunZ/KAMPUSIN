"use client";

import { useState, useTransition } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";

import { toggleBookmarkAction } from "@/app/actions/bookmarks";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils/cn";

export function BookmarkButton({
  opportunityId,
  bookmarked,
  withLabel = false,
}: {
  opportunityId: string;
  bookmarked: boolean;
  withLabel?: boolean;
}) {
  const [saved, setSaved] = useState(bookmarked);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [prevBookmarked, setPrevBookmarked] = useState(bookmarked);
  if (bookmarked !== prevBookmarked) {
    setPrevBookmarked(bookmarked);
    setSaved(bookmarked);
  }

  function handleClick() {
    // Jika sudah tersimpan, minta konfirmasi sebelum menghapus (aksi destruktif)
    if (saved) {
      setConfirmOpen(true);
      return;
    }

    // Jika belum tersimpan, langsung simpan
    setError(null);
    setSaved(true);
    startTransition(async () => {
      const result = await toggleBookmarkAction(opportunityId, true);
      if (!result.ok) {
        setSaved(false);
        setError(result.error ?? "Gagal menyimpan bookmark.");
      }
    });
  }

  function handleConfirmRemove() {
    setConfirmOpen(false);
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await toggleBookmarkAction(opportunityId, false);
      if (!result.ok) {
        setSaved(true);
        setError(result.error ?? "Gagal menghapus bookmark.");
      }
    });
  }

  return (
    <>
      <div className="flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={handleClick}
          disabled={pending}
          aria-pressed={saved}
          title={
            saved
              ? "Tersimpan. Klik untuk menghapus dari tersimpan."
              : "Simpan peluang ini"
          }
          className={cn(
            "inline-flex items-center justify-center gap-1.5 rounded-full font-medium text-xs transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 select-none py-1.5",
            withLabel ? "px-3.5" : "px-3",
            saved
              ? "bg-blue-50 text-[#2f5bff] border border-blue-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
              : "border border-slate-200 bg-white text-slate-700 hover:border-[#2f5bff] hover:text-[#2f5bff]",
          )}
        >
          {saved ? (
            <>
              <BookmarkCheck className="size-3.5 shrink-0 text-[#2f5bff]" aria-hidden="true" />
              <span>Tersimpan</span>
            </>
          ) : (
            <>
              <Bookmark className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Simpan</span>
            </>
          )}
        </button>

        {error ? (
          <p role="alert" className="text-xs font-medium text-[#b91c1c]">
            {error}
          </p>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus dari tersimpan?"
        description="Peluang ini akan dihapus dari daftar tersimpan kamu. Kamu tetap dapat menyimpannya kembali melalui halaman Eksplorasi."
        confirmLabel="Ya, hapus"
        pending={pending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmRemove}
      />
    </>
  );
}
