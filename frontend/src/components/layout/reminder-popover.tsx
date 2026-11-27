"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Bell, ListChecks, Loader2 } from "lucide-react";

import { getBookmarksAction } from "@/app/actions/bookmarks";
import { getTasksAction } from "@/app/actions/tasks";
import { describeDeadline, formatDate } from "@/lib/utils/format";
import type { Opportunity, Task } from "@/lib/api/types";

type Fetched =
  | { status: "idle" | "loading" | "error" }
  | { status: "done"; bookmarks: Opportunity[]; tasks: Task[] };

const READ_STORAGE_KEY = "kampusin.notif.read.v1";

/** Kunci stabil per pengingat; tenggat ikut disertakan agar perubahan tenggat jadi belum dibaca lagi. */
function taskKey(task: Task) {
  return `task:${task.id}:${task.due_at ?? ""}`;
}

function bookmarkKey(bookmark: Opportunity) {
  return `opp:${bookmark.id}:${bookmark.deadline_at ?? ""}`;
}

function loadReadKeys(): Set<string> {
  try {
    const raw = localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((k): k is string => typeof k === "string"));
  } catch {
    return new Set();
  }
}

function persistReadKeys(keys: Set<string>) {
  try {
    // Simpan maksimal 300 kunci terakhir agar localStorage tidak membengkak.
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...keys].slice(-300)));
  } catch {
    // localStorage tidak tersedia; status baca hanya berlaku untuk sesi ini.
  }
}

/**
 * ReminderPopover — notifikasi pengingat tenggat dari bookmark dan tugas milik
 * pengguna (data nyata, bukan contoh). Pengingat yang sudah dibaca disembunyikan.
 */
export function ReminderPopover() {
  const [open, setOpen] = useState(false);
  const [fetched, setFetched] = useState<Fetched>({ status: "idle" });
  const [readKeys, setReadKeys] = useState<Set<string> | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setReadKeys(loadReadKeys());
  }, []);

  function markRead(keys: string[]) {
    setReadKeys((prev) => {
      const next = new Set(prev ?? []);
      for (const key of keys) next.add(key);
      persistReadKeys(next);
      return next;
    });
  }

  function load() {
    setFetched({ status: "loading" });
    startTransition(async () => {
      const [bookmarkResult, taskResult] = await Promise.all([
        getBookmarksAction(),
        getTasksAction(),
      ]);

      if (!bookmarkResult.ok && !taskResult.ok) {
        setFetched({ status: "error" });
        return;
      }

      setFetched({
        status: "done",
        bookmarks: bookmarkResult.ok ? bookmarkResult.items : [],
        tasks: taskResult.ok ? taskResult.items : [],
      });
    });
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function toggle() {
    const next = !open;
    setOpen(next);
    // Selalu muat ulang saat dibuka agar tugas/bookmark terbaru langsung terlihat.
    if (next) load();
  }

  const dueTasks =
    fetched.status === "done"
      ? fetched.tasks
          .filter((t) => t.status !== "done" && t.due_at)
          .sort(
            (a, b) =>
              new Date(a.due_at as string).getTime() -
              new Date(b.due_at as string).getTime(),
          )
      : [];

  const dueBookmarks =
    fetched.status === "done"
      ? fetched.bookmarks
          .filter((o) => o.deadline_at)
          .sort(
            (a, b) =>
              new Date(a.deadline_at as string).getTime() -
              new Date(b.deadline_at as string).getTime(),
          )
      : [];

  const unreadTasks = dueTasks.filter((t) => !readKeys?.has(taskKey(t)));
  const unreadBookmarks = dueBookmarks.filter((o) => !readKeys?.has(bookmarkKey(o)));
  const visibleTasks = unreadTasks.slice(0, 4);
  const visibleBookmarks = unreadBookmarks.slice(0, 4);

  const totalCount = dueTasks.length + dueBookmarks.length;
  const unreadCount = unreadTasks.length + unreadBookmarks.length;
  const hasUnread = unreadCount > 0;
  const allRead = totalCount > 0 && unreadCount === 0;

  function markAllRead() {
    markRead([...dueTasks.map(taskKey), ...dueBookmarks.map(bookmarkKey)]);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggle}
        aria-label="Pengingat tenggat"
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white transition-colors hover:border-[#2f5bff]"
      >
        <Bell className="size-4.5 text-slate-700" aria-hidden="true" />
        {readKeys !== null && hasUnread && (
          <span
            className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#2f5bff]"
            aria-hidden="true"
          />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Pengingat tenggat dan tugas"
          className="fixed inset-x-3 top-24 z-50 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-900">
              Pengingat
              {readKeys !== null && unreadCount > 0 && (
                <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#2f5bff]">
                  {unreadCount} baru
                </span>
              )}
            </span>
            <Link
              href="/productivity"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-[#2f5bff] underline underline-offset-4 hover:text-[#1f43d6]"
            >
              Buka kalender
            </Link>
          </div>

          <div className="mt-3 flex max-h-80 flex-col gap-2 overflow-y-auto">
            {fetched.status === "loading" || isPending ? (
              <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-500">
                <Loader2 className="size-4 animate-spin text-[#2f5bff]" />
                Memuat pengingat…
              </div>
            ) : fetched.status === "error" ? (
              <p role="alert" className="py-4 text-center text-xs text-[#b91c1c]">
                Pengingat gagal dimuat. Coba buka kembali.
              </p>
            ) : allRead ? (
              <div className="py-4 text-center">
                <p className="text-xs font-semibold text-slate-800">Semua pengingat sudah dibaca</p>
                <p className="mt-1 text-xs text-slate-500">
                  Pengingat baru akan muncul saat ada tenggat yang perlu dipantau.
                </p>
              </div>
            ) : !hasUnread ? (
              <div className="py-4 text-center">
                <p className="text-xs font-semibold text-slate-800">Belum ada tenggat dipantau</p>
                <p className="mt-1 text-xs text-slate-500">
                  Simpan peluang berdeadline atau tambah tugas agar diingatkan di sini.
                </p>
                <Link
                  href="/explore?sort=deadline_asc"
                  onClick={() => setOpen(false)}
                  className="mt-3 inline-block rounded-full bg-[#2f5bff] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1f43d6]"
                >
                  Cari peluang
                </Link>
              </div>
            ) : (
              <>
                {visibleTasks.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Tugas
                    </p>
                    {visibleTasks.map((task) => {
                      const state = describeDeadline(task.due_at);
                      return (
                        <Link
                          key={task.id}
                          href="/productivity"
                          onClick={() => markRead([taskKey(task)])}
                          className="flex items-start gap-3 rounded-xl border border-slate-100 p-2.5 transition-colors hover:border-[#2f5bff]/40 hover:bg-slate-50"
                        >
                          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2f5bff]">
                            <ListChecks className="size-3.5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-xs font-semibold leading-snug text-slate-900">
                              {task.title}
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 text-[11px]">
                              <span
                                className={
                                  state?.tone === "danger"
                                    ? "font-bold text-[#b91c1c]"
                                    : state?.tone === "warning"
                                      ? "font-bold text-[#b45309]"
                                      : "font-medium text-slate-500"
                                }
                              >
                                {state?.label ?? "Tenggat tercatat"}
                              </span>
                              <span className="text-slate-500">
                                · {formatDate(task.due_at)}
                              </span>
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {visibleBookmarks.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Tenggat peluang
                    </p>
                    {visibleBookmarks.map((item) => {
                      const state = describeDeadline(item.deadline_at);
                      return (
                        <Link
                          key={item.id}
                          href={`/opportunities/${item.id}`}
                          onClick={() => markRead([bookmarkKey(item)])}
                          className="flex items-start gap-3 rounded-xl border border-slate-100 p-2.5 transition-colors hover:border-[#2f5bff]/40 hover:bg-slate-50"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-xs font-semibold leading-snug text-slate-900">
                              {item.title}
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 text-[11px]">
                              <span
                                className={
                                  state?.tone === "danger"
                                    ? "font-bold text-[#b91c1c]"
                                    : state?.tone === "warning"
                                      ? "font-bold text-[#b45309]"
                                      : "font-medium text-slate-500"
                                }
                              >
                                {state?.label ?? "Tenggat tercatat"}
                              </span>
                              <span className="text-slate-500">
                                · {formatDate(item.deadline_at)}
                              </span>
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <Link
              href="/bookmarks"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-slate-600 transition-colors hover:text-[#2f5bff]"
            >
              Peluang tersimpan
            </Link>
            {hasUnread ? (
              <button
                type="button"
                onClick={markAllRead}
                className="cursor-pointer rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-[#2f5bff] hover:text-white"
              >
                Tandai semua dibaca
              </button>
            ) : allRead ? (
              <span className="text-[11px] font-medium text-slate-400">Semua sudah dibaca</span>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
