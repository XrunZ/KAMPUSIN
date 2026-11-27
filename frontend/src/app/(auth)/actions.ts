"use server";

import { redirect } from "next/navigation";

import { ApiError, apiSend } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { decodeToken } from "@/lib/auth/jwt";
import {
  clearSession,
  getRefreshToken,
  saveSession,
} from "@/lib/auth/session";

type Tokens = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};

export type AuthState = {
  error?: string;
  fields?: Record<string, string>;
};

/** Hanya izinkan redirect internal agar tidak terjadi open redirect. */
function safeNext(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

function toState(error: unknown): AuthState {
  if (error instanceof ApiError) {
    const fields: Record<string, string> = {};
    for (const detail of error.details) {
      fields[detail.field] = detail.message;
    }
    return { error: error.message, fields };
  }
  return { error: "Tidak dapat memproses permintaan. Coba lagi." };
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const rawNext = String(formData.get("next") ?? "").trim();
  const next = safeNext(rawNext);

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  let accessToken: string;
  try {
    const { data } = await apiSend<{ tokens: Tokens }>(
      endpoints.auth.login,
      "POST",
      { email, password },
    );
    await saveSession(data.tokens);
    accessToken = data.tokens.access_token;
  } catch (error) {
    return toState(error);
  }

  // Tanpa tujuan eksplisit, admin masuk ke dashboard admin, bukan area mahasiswa.
  const role = decodeToken(accessToken)?.role;
  if (!rawNext && role === "admin") redirect("/admin");
  redirect(next);
}

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();

  if (!email || !password || !fullName) {
    return { error: "Semua kolom wajib diisi." };
  }

  try {
    await apiSend(endpoints.auth.register, "POST", {
      email,
      password,
      full_name: fullName,
    });
    const { data } = await apiSend<{ tokens: Tokens }>(
      endpoints.auth.login,
      "POST",
      { email, password },
    );
    await saveSession(data.tokens);
  } catch (error) {
    return toState(error);
  }

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const refreshToken = await getRefreshToken();
  try {
    await apiSend(endpoints.auth.logout, "POST", {
      refresh_token: refreshToken ?? "",
    });
  } catch {
    // Logout lokal tetap dilanjutkan walau server tidak dapat dihubungi.
  }
  await clearSession();
  redirect("/login");
}
