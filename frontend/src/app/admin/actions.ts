"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ApiError, apiSend } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Role } from "@/lib/api/types";

export type OpportunityState = {
  ok?: boolean;
  error?: string;
  fields?: Record<string, string>;
};

/** Input datetime-local tidak memiliki zona waktu; aplikasi memakai WIB. */
function toISO(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::\d{2})?/.exec(trimmed);
  if (match) {
    const d = new Date(`${match[1]}:00+07:00`);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  return null;
}

export async function saveOpportunityAction(
  _prev: OpportunityState,
  formData: FormData,
): Promise<OpportunityState> {
  const id = String(formData.get("id") ?? "");
  const payload = {
    category: String(formData.get("category") ?? ""),
    title: String(formData.get("title") ?? "").trim(),
    summary: String(formData.get("summary") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    organizer_name: String(formData.get("organizer_name") ?? "").trim(),
    registration_url: String(formData.get("registration_url") ?? "").trim() || null,
    location: String(formData.get("location") ?? "").trim() || null,
    start_at: toISO(String(formData.get("start_at") ?? "")),
    deadline_at: toISO(String(formData.get("deadline_at") ?? "")),
    status: String(formData.get("status") ?? "draft"),
  };

  try {
    if (id) {
      await apiSend(endpoints.admin.opportunities(id), "PATCH", payload);
    } else {
      await apiSend(endpoints.admin.opportunities(), "POST", payload);
    }
  } catch (error) {
    if (error instanceof ApiError) {
      const fields: Record<string, string> = {};
      for (const detail of error.details) {
        fields[detail.field] = detail.message;
      }
      return { error: error.message, fields };
    }
    return { error: "Peluang gagal disimpan. Coba lagi." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/opportunities");
  revalidatePath("/explore");
  redirect("/admin/opportunities");
}

export async function archiveOpportunityAction(id: string): Promise<void> {
  await apiSend(endpoints.admin.opportunities(id), "DELETE");
  revalidatePath("/admin");
  revalidatePath("/admin/opportunities");
  revalidatePath("/explore");
}

/** Hapus permanen — hanya untuk peluang berstatus arsip; bookmark terkait ikut hilang. */
export async function purgeOpportunityAction(id: string): Promise<{ error?: string }> {
  try {
    await apiSend(`${endpoints.admin.opportunities(id)}/permanent`, "DELETE");
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    return { error: "Peluang gagal dihapus permanen." };
  }
  revalidatePath("/admin");
  revalidatePath("/admin/opportunities");
  revalidatePath("/explore");
  return {};
}

export type RoleState = { error?: string; ok?: boolean };

export async function updateRoleAction(
  userId: string,
  role: Role,
): Promise<RoleState> {
  try {
    await apiSend(endpoints.admin.userRole(userId), "PATCH", { role });
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    return { error: "Role gagal diubah." };
  }
  revalidatePath("/admin/users");
  return { ok: true };
}

export type UserState = { ok?: boolean; error?: string; fields?: Record<string, string> };

export async function updateUserAction(
  _prev: UserState,
  formData: FormData,
): Promise<UserState> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "User tidak ditemukan." };
  const payload = {
    full_name: String(formData.get("full_name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
  };

  try {
    await apiSend(endpoints.admin.user(id), "PATCH", payload);
  } catch (error) {
    if (error instanceof ApiError) {
      const fields: Record<string, string> = {};
      for (const detail of error.details) {
        fields[detail.field] = detail.message;
      }
      return { error: error.message, fields };
    }
    return { error: "Data pengguna gagal disimpan. Coba lagi." };
  }

  revalidatePath("/admin/users");
  redirect("/admin/users");
}

export async function deleteUserAction(
  userId: string,
): Promise<{ error?: string }> {
  try {
    await apiSend(endpoints.admin.user(userId), "DELETE");
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    return { error: "Akun gagal dihapus." };
  }
  revalidatePath("/admin/users");
  return {};
}

export async function resetUserPasswordAction(
  userId: string,
  newPassword: string,
): Promise<{ error?: string }> {
  try {
    await apiSend(endpoints.admin.userPassword(userId), "POST", {
      new_password: newPassword,
    });
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    return { error: "Password gagal direset." };
  }
  revalidatePath("/admin/users");
  return {};
}

export type CategoryState = { ok?: boolean; error?: string; fields?: Record<string, string> };

export async function saveCategoryAction(
  _prev: CategoryState,
  formData: FormData,
): Promise<CategoryState> {
  const id = String(formData.get("id") ?? "");
  const payload = {
    code: String(formData.get("code") ?? "").trim().toLowerCase(),
    name: String(formData.get("name") ?? "").trim(),
  };
  if (!payload.code) return { error: "Kode kategori wajib diisi.", fields: { code: "Kode wajib diisi" } };
  if (!payload.name) return { error: "Nama kategori wajib diisi.", fields: { name: "Nama wajib diisi" } };

  try {
    if (id) {
      await apiSend(endpoints.admin.categories(id), "PATCH", payload);
    } else {
      await apiSend(endpoints.admin.categories(), "POST", payload);
    }
  } catch (error) {
    if (error instanceof ApiError) {
      const fields: Record<string, string> = {};
      for (const detail of error.details) {
        fields[detail.field] = detail.message;
      }
      return { error: error.message, fields };
    }
    return { error: "Kategori gagal disimpan. Coba lagi." };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/explore");
  redirect("/admin/categories");
}

export async function deleteCategoryAction(id: string): Promise<{ error?: string }> {
  try {
    await apiSend(endpoints.admin.categories(id), "DELETE");
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    return { error: "Kategori gagal dihapus." };
  }
  revalidatePath("/admin/categories");
  revalidatePath("/explore");
  return {};
}
