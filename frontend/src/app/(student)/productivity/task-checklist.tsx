"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Circle, Plus, Trash2, CalendarDays, Pencil, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  createTaskAction,
  deleteTaskAction,
  importLegacyTasksAction,
  updateTaskAction,
} from "@/app/actions/tasks";
import type { Task, TaskStatus } from "@/lib/api/types";

type UrgencyTier = "high" | "medium" | "low";

const DAY_MS = 86_400_000;
const urgencyStyles: Record<UrgencyTier, string> = {
  high: "bg-red-50 text-[#b91c1c]",
  medium: "bg-amber-50 text-[#b45309]",
  low: "bg-blue-50 text-[#1f43d6]",
};
const TIER_RANK: Record<UrgencyTier, number> = { high: 0, medium: 1, low: 2 };

/** Kunci lama; hanya dibaca sekali untuk memindahkan tugas ke backend. */
const LEGACY_STORAGE_KEY = "kampusin.tasks.v1";

/** Parse tanggal dari ISO penuh atau YYYY-MM-DD tanpa pergeseran zona waktu. */
function parseDueDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatShortDate(value: string): string {
  const d = parseDueDate(value);
  return d ? d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }) : value;
}

/** Input date (YYYY-MM-DD) → ISO tengah malam lokal, agar tanggal tidak bergeser. */
function dateInputToISO(value: string): string | null {
  if (!value) return null;
  const d = parseDueDate(value);
  return d ? d.toISOString() : null;
}

/** ISO dari backend → nilai input date lokal (YYYY-MM-DD). */
function isoToDateInput(value: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}

/** Selisih hari kalender antara tenggat dan hari ini; null jika tak ada tenggat valid. */
function calendarDaysLeft(dueAt: string, now: Date): number | null {
  const due = parseDueDate(dueAt);
  if (!due) return null;
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((startOfDay(due) - startOfDay(now)) / DAY_MS);
}

/** Prioritas otomatis: makin dekat deadline, makin tinggi tingkatnya. */
function urgencyOf(daysLeft: number | null): { tier: UrgencyTier; label: string } {
  if (daysLeft === null) return { tier: "low", label: "Tanpa tenggat" };
  if (daysLeft < 0) return { tier: "high", label: "Terlewat" };
  if (daysLeft === 0) return { tier: "high", label: "Hari ini" };
  if (daysLeft === 1) return { tier: "high", label: "Besok" };
  if (daysLeft <= 2) return { tier: "high", label: `${daysLeft} hari lagi` };
  if (daysLeft <= 7) return { tier: "medium", label: `${daysLeft} hari lagi` };
  return { tier: "low", label: `${daysLeft} hari lagi` };
}

function isDone(task: Task) {
  return task.status === "done";
}

export function TaskChecklist({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTaskInput, setNewTaskInput] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editDue, setEditDue] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const legacyImported = useRef(false);

  useEffect(() => {
    setNow(new Date());

    // Pindahkan tugas buatan pengguna dari localStorage lama ke backend, sekali saja.
    if (legacyImported.current) return;
    legacyImported.current = true;
    try {
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return;
      const stored = JSON.parse(raw) as Array<{ id?: string; label?: string; dueAt?: string }>;
      const legacy = stored
        .filter((t) => t.id?.startsWith("custom-") && t.label?.trim())
        .map((t) => ({
          title: t.label!.trim(),
          due_at: t.dueAt ? dateInputToISO(t.dueAt.slice(0, 10)) : null,
        }));
      if (legacy.length === 0) {
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        return;
      }
      importLegacyTasksAction(legacy).then((created) => {
        if (created.length > 0) {
          setTasks((prev) => {
            const ids = new Set(prev.map((t) => t.id));
            return [...prev, ...created.filter((t) => !ids.has(t.id))];
          });
        }
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      });
    } catch {
      // localStorage tidak tersedia; checklist tetap memakai data backend.
    }
  }, []);

  const startEditTask = (task: Task) => {
    setEditId(task.id);
    setEditLabel(task.title);
    setEditDue(isoToDateInput(task.due_at));
  };

  const saveEditTask = async () => {
    if (!editId || !editLabel.trim() || pending) return;
    setPending(true);
    setError(null);
    const result = await updateTaskAction(editId, {
      title: editLabel.trim(),
      due_at: dateInputToISO(editDue),
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTasks((prev) => prev.map((t) => (t.id === result.task.id ? result.task : t)));
    setEditId(null);
    setEditLabel("");
    setEditDue("");
  };

  const toggleTask = async (task: Task) => {
    if (pending) return;
    const nextStatus: TaskStatus = isDone(task) ? "todo" : "done";
    setPending(true);
    setError(null);
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)),
    );
    const result = await updateTaskAction(task.id, { status: nextStatus });
    setPending(false);
    if (!result.ok) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t)),
      );
      setError(result.error);
      return;
    }
    setTasks((prev) => prev.map((t) => (t.id === result.task.id ? result.task : t)));
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTaskInput.trim();
    if (!title || pending) return;
    setPending(true);
    setError(null);
    const result = await createTaskAction({
      title,
      due_at: dateInputToISO(newDueDate),
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTasks((prev) => [...prev, result.task]);
    setNewTaskInput("");
    setNewDueDate("");
  };

  const confirmDelete = async () => {
    if (!deleteId || pending) return;
    setPending(true);
    setError(null);
    const result = await deleteTaskAction(deleteId);
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "Gagal menghapus tugas.");
      return;
    }
    setTasks((prev) => prev.filter((t) => t.id !== deleteId));
    setDeleteId(null);
  };

  const pendingDelete = tasks.find((t) => t.id === deleteId) ?? null;

  const taskUrgency = (t: Task) => {
    const days = now && t.due_at ? calendarDaysLeft(t.due_at, now) : null;
    return { days, ...urgencyOf(days) };
  };

  const doneCount = tasks.filter(isDone).length;
  const sorted = [...tasks].sort((a, b) => {
    if (isDone(a) !== isDone(b)) return isDone(a) ? 1 : -1;
    const ua = taskUrgency(a);
    const ub = taskUrgency(b);
    if (ua.tier !== ub.tier) return TIER_RANK[ua.tier] - TIER_RANK[ub.tier];
    if (ua.days === null && ub.days === null) return 0;
    if (ua.days === null) return 1;
    if (ub.days === null) return -1;
    return ua.days - ub.days;
  });

  return (
    <>
      <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Daftar Tugas
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Prioritas otomatis dari tenggat: makin dekat, makin atas
              </p>
            </div>
            <span className="shrink-0 text-xs font-medium text-slate-500">
              {doneCount} dari {tasks.length} selesai
            </span>
          </div>

          <form onSubmit={addTask} className="mb-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newTaskInput}
              onChange={(e) => setNewTaskInput(e.target.value)}
              placeholder="Tambah tugas persiapan, misal: upload transkrip nilai"
              aria-label="Judul tugas baru"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[#2f5bff] focus:outline-none focus:ring-1 focus:ring-[#2f5bff]"
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                aria-label="Tenggat tugas, opsional"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 focus:border-[#2f5bff] focus:outline-none sm:flex-none"
              />
              <button
                type="submit"
                disabled={!newTaskInput.trim() || pending}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#2f5bff] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1f43d6] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {pending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="size-4" aria-hidden="true" />
                )}
                <span>Tambah</span>
              </button>
            </div>
          </form>

          {error && (
            <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-[#b91c1c]">
              {error}
            </p>
          )}

          {tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">Belum ada tugas</p>
              <p className="mt-1 text-xs text-slate-500">
                Tambahkan tugas persiapan di atas agar tenggatnya ikut muncul di notifikasi.
              </p>
            </div>
          ) : (
            <ol className="flex flex-col gap-2.5" aria-label="Daftar tugas">
              {sorted.map((task) => {
                const u = taskUrgency(task);
                const done = isDone(task);
                return (
                  <li
                    key={task.id}
                    className={cn(
                      "group flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors",
                      done
                        ? "border-slate-200/60 bg-slate-50/70"
                        : "border-slate-200 bg-white hover:border-[#2f5bff]/50",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(task)}
                      disabled={pending}
                      aria-pressed={done}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left disabled:cursor-wait"
                    >
                      <span className="shrink-0" aria-hidden="true">
                        {done ? (
                          <CheckCircle2 className="size-5 text-[#2f5bff]" />
                        ) : (
                          <Circle className="size-5 text-slate-400 group-hover:text-[#2f5bff]" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block break-words text-sm leading-snug",
                            done ? "text-slate-500 line-through" : "font-medium text-slate-900",
                          )}
                        >
                          {task.title}
                        </span>
                        {task.due_at && !done && (
                          <span className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-600">
                            <CalendarDays className="size-3" aria-hidden="true" />
                            Tenggat {formatShortDate(task.due_at)}
                          </span>
                        )}
                      </span>
                    </button>

                    {done ? (
                      <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-success">
                        Selesai
                      </span>
                    ) : (
                      <span
                        title={task.due_at ? `Tenggat ${formatShortDate(task.due_at)}` : undefined}
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap",
                          urgencyStyles[u.tier],
                        )}
                      >
                        {u.label}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => startEditTask(task)}
                      disabled={done || pending}
                      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#2f5bff] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                      title={done ? "Tugas selesai tidak dapat diubah" : "Edit tugas"}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                      <span className="sr-only">Edit tugas {task.title}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteId(task.id)}
                      disabled={pending}
                      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#b91c1c] disabled:cursor-wait"
                      title="Hapus tugas"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      <span className="sr-only">Hapus tugas {task.title}</span>
                    </button>

                    {editId === task.id && (
                      <div className="flex w-full flex-col items-stretch gap-2 border-t border-slate-100 pt-2 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={editLabel}
                          onChange={(e) => setEditLabel(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void saveEditTask();
                            }
                            if (e.key === "Escape") setEditId(null);
                          }}
                          placeholder="Nama tugas..."
                          aria-label={`Nama baru untuk ${task.title}`}
                          className="flex-1 rounded-lg border border-[#2f5bff] bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#2f5bff]"
                          autoFocus
                        />
                        <input
                          type="date"
                          value={editDue}
                          onChange={(e) => setEditDue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void saveEditTask();
                            }
                            if (e.key === "Escape") setEditId(null);
                          }}
                          aria-label={`Tenggat baru untuk ${task.title}`}
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#2f5bff]"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void saveEditTask()}
                            disabled={!editLabel.trim() || pending}
                            className="cursor-pointer rounded-lg bg-[#2f5bff] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1f43d6] disabled:opacity-50"
                          >
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditId(null)}
                            className="cursor-pointer rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-800"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {tasks.length > 0 && (
          <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#081226] p-4 text-white">
            <span className="text-xs text-white/70">Progres persiapan</span>
            <span className="text-xs font-semibold text-[#93c5fd]">
              {Math.round((doneCount / tasks.length) * 100)}% selesai
            </span>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Hapus tugas ini?"
        description={pendingDelete ? `"${pendingDelete.title}" akan dihapus dari daftar.` : ""}
        confirmLabel="Ya, hapus"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
