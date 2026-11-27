"use server";

import { revalidatePath } from "next/cache";

import { ApiError, apiGet, apiSend } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Opportunity } from "@/lib/api/types";

export type BookmarkResult = { ok: boolean; error?: string };

export async function toggleBookmarkAction(
  opportunityId: string,
  shouldBookmark: boolean,
): Promise<BookmarkResult> {
  try {
    if (shouldBookmark) {
      await apiSend(endpoints.bookmarks(opportunityId), "POST");
    } else {
      await apiSend(endpoints.bookmarks(opportunityId), "DELETE");
    }
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Gagal memperbarui bookmark." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/explore");
  revalidatePath("/bookmarks");
  revalidatePath("/productivity");
  revalidatePath(`/opportunities/${opportunityId}`);
  return { ok: true };
}

/** Bookmark aktif pengguna; dipakai popover pengingat (data nyata, bukan contoh). */
export async function getBookmarksAction(): Promise<
  { ok: true; items: Opportunity[] } | { ok: false; error: string }
> {
  try {
    const { data } = await apiGet<Opportunity[]>(endpoints.bookmarks());
    return { ok: true, items: data };
  } catch {
    return { ok: false, error: "Pengingat gagal dimuat." };
  }
}
