import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type { Role } from "@/lib/api/types";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/cookies";
import { decodeToken } from "@/lib/auth/jwt";

export { ACCESS_COOKIE, REFRESH_COOKIE };

export type Session = {
  userId: string;
  role: Role;
};

const isProduction = process.env.NODE_ENV === "production";

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProduction,
    path: "/",
    maxAge,
  };
}

export async function getAccessToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value;
}

export async function getSession(): Promise<Session | null> {
  const payload = decodeToken(await getAccessToken());
  if (!payload) return null;
  return { userId: payload.sub, role: payload.role };
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function requireAdmin(): Promise<Session> {
  const session = await requireSession();
  if (session.role !== "admin") redirect("/dashboard");
  return session;
}

/** Menyimpan token di cookie httpOnly agar tidak dapat dibaca JavaScript klien. */
export async function saveSession(tokens: {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}) {
  const store = await cookies();
  store.set(ACCESS_COOKIE, tokens.access_token, cookieOptions(tokens.expires_in));
  store.set(REFRESH_COOKIE, tokens.refresh_token, cookieOptions(60 * 60 * 24 * 30));
}

export async function clearSession() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function getRefreshToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value;
}
