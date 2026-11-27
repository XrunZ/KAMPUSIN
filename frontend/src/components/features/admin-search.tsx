"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";

/**
 * Kolom pencarian ringkas untuk tabel admin. Query disimpan di URL (`?q=`)
 * agar hasil dapat di-bookmark dan tetap ada setelah refresh.
 */
export function AdminSearch({
  basePath,
  defaultValue = "",
  placeholder,
  label,
}: {
  basePath: string;
  defaultValue?: string;
  placeholder: string;
  label: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [prevDefault, setPrevDefault] = useState(defaultValue);
  const [isPending, startTransition] = useTransition();

  // Sinkronkan input saat hasil server berubah (mis. tombol back browser).
  if (defaultValue !== prevDefault) {
    setPrevDefault(defaultValue);
    setValue(defaultValue);
  }

  const apply = (next: string) => {
    const q = next.trim();
    startTransition(() => {
      router.push(q ? `${basePath}?q=${encodeURIComponent(q)}` : basePath);
    });
  };

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        apply(value);
      }}
      className="flex w-full max-w-md items-center gap-2"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
          aria-hidden="true"
        />
        <input
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          aria-label={label}
          className="w-full rounded-xl border border-neutral-300 bg-white py-2 pl-10 pr-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#2f5bff] focus:outline-none focus:ring-1 focus:ring-[#2f5bff] transition-colors"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              apply("");
            }}
            aria-label="Hapus pencarian"
            title="Hapus pencarian"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="shrink-0 rounded-xl bg-[#2f5bff] px-4 py-2 text-xs font-bold text-white hover:bg-[#1f43d6] transition-colors cursor-pointer disabled:opacity-50"
      >
        {isPending ? "Mencari..." : "Cari"}
      </button>
    </form>
  );
}
