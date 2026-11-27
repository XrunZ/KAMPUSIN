import { NextResponse, type NextRequest } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/cookies";
import { decodeToken, isExpired } from "@/lib/auth/jwt";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080/api/v1";
const AUTH_PATHS = new Set(["/login", "/register"]);
const PUBLIC_PATHS = new Set(["/", "/explore"]);
// Detail peluang ikut publik agar tautan dari katalog tidak memaksa login.
const PUBLIC_PREFIXES = ["/opportunities/"];
// Halaman khusus mahasiswa. Admin yang membukanya dialihkan ke dashboard admin.
const STUDENT_PATHS = new Set([
  "/dashboard",
  "/bookmarks",
  "/communities",
  "/productivity",
  "/ai-chat",
  "/profile",
]);

function isPublicPath(pathname: string) {
  return (
    PUBLIC_PATHS.has(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

type RefreshedTokens = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};

/**
 * Middleware menjaga dua hal:
 * 1. Access token yang kedaluwarsa diperbarui memakai refresh token.
 * 2. Halaman privat dan halaman admin tidak dapat dibuka tanpa sesi yang sah.
 * Otorisasi sebenarnya tetap ditegakkan backend.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  const isAuthPage = AUTH_PATHS.has(pathname);
  const isPublic = isAuthPage || isPublicPath(pathname);

  if ((!accessToken || isExpired(accessToken)) && refreshToken) {
    const tokens = await refresh(refreshToken);
    if (tokens) {
      // Redirect agar server component membaca cookie yang sudah diperbarui.
      const response = NextResponse.redirect(request.nextUrl.clone());
      storeTokens(response, tokens);
      return response;
    }
    const response = isPublic
      ? NextResponse.next()
      : NextResponse.redirect(loginUrl(request));
    clearTokens(response);
    return response;
  }

  if (isAuthPage) {
    if (accessToken && !isExpired(accessToken)) {
      const role = decodeToken(accessToken)?.role;
      return NextResponse.redirect(
        new URL(role === "admin" ? "/admin" : "/dashboard", request.url),
      );
    }
    return NextResponse.next();
  }

  if (isPublic) {
    return NextResponse.next();
  }

  if (!accessToken || isExpired(accessToken)) {
    return NextResponse.redirect(loginUrl(request));
  }

  const payload = decodeToken(accessToken);
  if (STUDENT_PATHS.has(pathname) && payload?.role === "admin") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (pathname.startsWith("/admin") && payload?.role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

async function refresh(refreshToken: string): Promise<RefreshedTokens | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: RefreshedTokens };
    return payload.data ?? null;
  } catch {
    return null;
  }
}

function storeTokens(response: NextResponse, tokens: RefreshedTokens) {
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(ACCESS_COOKIE, tokens.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: tokens.expires_in,
  });
  response.cookies.set(REFRESH_COOKIE, tokens.refresh_token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

function clearTokens(response: NextResponse) {
  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
}

function loginUrl(request: NextRequest) {
  const target = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  return new URL(`/login?next=${encodeURIComponent(target)}`, request.url);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
