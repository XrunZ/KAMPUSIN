"use server";

import { revalidatePath } from "next/cache";

import { ApiError, apiGet, apiSend } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Task, TaskStatus } from "@/lib/api/types";

export type TaskResult =
  | { ok: true; task: Task }
  | { ok: false; error: string };

export type TaskListResult =
  | { ok: true; items: Task[] }
  | { ok: false; error: string };

export type TaskSuggestion = {
  title: string;
  due_at: string;
  source_opportunity_id: string;
};

type TaskInput = {
  title: string;
  due_at: string | null;
};

type TaskPatch = {
  title?: string;
  status?: TaskStatus;
  due_at?: string | null;
};

function revalidateTasks() {
  revalidatePath("/productivity");
  revalidatePath("/dashboard");
}

function messageOf(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export async function getTasksAction(): Promise<TaskListResult> {
  try {
    const { data } = await apiGet<Task[]>(endpoints.tasks());
    return { ok: true, items: data };
  } catch {
    return { ok: false, error: "Daftar tugas gagal dimuat." };
  }
}

export async function createTaskAction(input: TaskInput): Promise<TaskResult> {
  try {
    const { data } = await apiSend<Task>(endpoints.tasks(), "POST", input);
    revalidateTasks();
    return { ok: true, task: data };
  } catch (error) {
    return { ok: false, error: messageOf(error, "Gagal menambah tugas.") };
  }
}

export async function updateTaskAction(
  id: string,
  patch: TaskPatch,
): Promise<TaskResult> {
  try {
    const { data } = await apiSend<Task>(endpoints.tasks(id), "PATCH", patch);
    revalidateTasks();
    return { ok: true, task: data };
  } catch (error) {
    return { ok: false, error: messageOf(error, "Gagal memperbarui tugas.") };
  }
}

export async function deleteTaskAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    await apiSend(endpoints.tasks(id), "DELETE");
    revalidateTasks();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageOf(error, "Gagal menghapus tugas.") };
  }
}

/**
 * Tugas saran dari peluang tersimpan dibuat sekali per peluang.
 * Endpoint POST bersifat idempoten untuk source_opportunity_id yang sama.
 */
export async function ensureSuggestedTasksAction(
  suggestions: TaskSuggestion[],
): Promise<TaskListResult> {
  try {
    const { data: existing } = await apiGet<Task[]>(endpoints.tasks());
    const known = new Set(
      existing
        .map((t) => t.source_opportunity_id)
        .filter((id): id is string => Boolean(id)),
    );

    const created: Task[] = [];
    for (const suggestion of suggestions) {
      if (known.has(suggestion.source_opportunity_id)) continue;
      try {
        const { data } = await apiSend<Task>(
          endpoints.tasks(),
          "POST",
          suggestion,
        );
        created.push(data);
      } catch {
        // Satu saran gagal tidak boleh menggagalkan seluruh daftar tugas.
      }
    }

    // Fungsi ini juga dipanggil saat render halaman, jadi jangan panggil revalidatePath.
    return { ok: true, items: [...existing, ...created] };
  } catch {
    return { ok: false, error: "Daftar tugas gagal dimuat." };
  }
}

/** Impor sekali jalan dari localStorage versi lama; mengembalikan tugas yang berhasil dibuat. */
export async function importLegacyTasksAction(
  items: TaskInput[],
): Promise<Task[]> {
  const created: Task[] = [];
  for (const item of items.slice(0, 50)) {
    try {
      const { data } = await apiSend<Task>(endpoints.tasks(), "POST", item);
      created.push(data);
    } catch {
      // Lewati tugas yang gagal diimpor.
    }
  }
  if (created.length > 0) revalidateTasks();
  return created;
}
