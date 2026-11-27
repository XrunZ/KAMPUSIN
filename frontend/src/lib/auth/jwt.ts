import type { Role } from "@/lib/api/types";

export type TokenPayload = {
  sub: string;
  role: Role;
  exp: number;
  iat: number;
};

/** Decode payload JWT tanpa verifikasi; verifikasi tetap dilakukan backend. */
export function decodeToken(token?: string | null): TokenPayload | null {
  if (!token) return null;
  const segment = token.split(".")[1];
  if (!segment) return null;
  try {
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );
    const payload = JSON.parse(atob(padded)) as TokenPayload;
    if (!payload.sub || !payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function isExpired(token?: string | null, skewMs = 5_000): boolean {
  const payload = decodeToken(token);
  if (!payload) return true;
  return payload.exp * 1000 < Date.now() + skewMs;
}
