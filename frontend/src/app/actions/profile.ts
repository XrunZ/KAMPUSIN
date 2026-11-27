"use server";

import { revalidatePath } from "next/cache";

import { ApiError, apiSend } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

export type ProfileState = {
  ok?: boolean;
  error?: string;
  fields?: Record<string, string>;
};

export async function updateProfileAction(
  _prev: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const payload = {
    full_name: String(formData.get("full_name") ?? "").trim(),
    study_program: String(formData.get("study_program") ?? "").trim(),
    semester: Number(formData.get("semester") ?? 0),
    bio: String(formData.get("bio") ?? "").trim() || null,
    interests: formData.getAll("interests").map(String),
  };

  if (payload.interests.length > 4) {
    return {
      error: "Maksimal 4 kategori minat yang dapat dipilih.",
      fields: { interests: "Maksimal 4 kategori minat" },
    };
  }

  try {
    await apiSend(endpoints.profile, "PATCH", payload);
  } catch (error) {
    if (error instanceof ApiError) {
      const fields: Record<string, string> = {};
      for (const detail of error.details) {
        fields[detail.field] = detail.message;
      }
      return { error: error.message, fields };
    }
    return { error: "Profil gagal disimpan. Coba lagi." };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { ok: true };
}

export type PasswordState = {
  ok?: boolean;
  error?: string;
  fields?: Record<string, string>;
};

export async function changePasswordAction(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const oldPassword = String(formData.get("old_password") ?? "");
  const newPassword = String(formData.get("new_password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  if (newPassword !== confirmPassword) {
    return {
      error: "Konfirmasi password baru tidak cocok",
      fields: { confirm_password: "Password konfirmasi harus sama dengan password baru" },
    };
  }

  try {
    await apiSend(endpoints.password, "POST", {
      old_password: oldPassword,
      new_password: newPassword,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      const fields: Record<string, string> = {};
      for (const detail of error.details) {
        fields[detail.field] = detail.message;
      }
      return { error: error.message, fields };
    }
    return { error: "Gagal mengganti password. Coba lagi nanti." };
  }

  return { ok: true };
}
