import "server-only";

import { getAccessToken } from "@/lib/auth/session";

const BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080/api/v1";

export type FieldError = { field: string; message: string };

export type Envelope<T> = {
  data: T;
  meta?: unknown;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: FieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ErrorPayload = {
  error?: { code?: string; message?: string; details?: FieldError[] };
};

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<Envelope<T>> {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      503,
      "NETWORK_ERROR",
      "Tidak dapat menghubungi server KAMPUSIN. Coba lagi sebentar.",
    );
  }

  if (response.status === 204) {
    return { data: undefined as T };
  }

  const payload = (await response.json().catch(() => null)) as
    | (Envelope<T> & ErrorPayload)
    | null;

  if (!response.ok) {
    const error = payload?.error;
    throw new ApiError(
      response.status,
      error?.code ?? "UNKNOWN",
      error?.message ?? "Terjadi kesalahan tak terduga",
      error?.details ?? [],
    );
  }

  return { data: (payload?.data ?? (undefined as T)), meta: payload?.meta };
}

export function apiGet<T>(path: string, init?: RequestInit) {
  return request<T>(path, { ...init, method: "GET" });
}

export function apiSend<T>(
  path: string,
  method: "POST" | "PATCH" | "PUT" | "DELETE",
  body?: unknown,
) {
  return request<T>(path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export function buildQuery(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || value === null) continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Terjadi kesalahan tak terduga. Coba lagi.";
}
