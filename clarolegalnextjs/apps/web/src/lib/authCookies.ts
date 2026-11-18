import { NextResponse } from "next/server";

/** True when the public app URL is plain HTTP (local Docker / dev). */
export function allowInsecureAuthCookies(): boolean {
  const raw =
    process.env.CLARO_AUTH_ALLOW_INSECURE_COOKIES?.trim() ||
    process.env.APP_PUBLIC_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "";
  if (process.env.CLARO_AUTH_ALLOW_INSECURE_COOKIES === "0") {
    return false;
  }
  if (!raw) {
    return process.env.NODE_ENV !== "production";
  }
  try {
    return new URL(raw).protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeAuthSetCookie(cookie: string): string {
  let normalized = cookie.replace(/;\s*Domain=[^;]+/gi, "");
  if (allowInsecureAuthCookies()) {
    normalized = normalized.replace(/;\s*Secure\b/gi, "");
  }
  return normalized;
}

export function rewriteResponseCookies(response: Response): NextResponse {
  if (!allowInsecureAuthCookies()) {
    if (response instanceof NextResponse) {
      return response;
    }
    return new NextResponse(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }

  const headers = new Headers(response.headers);
  const getSetCookie = (headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
  const setCookies =
    typeof getSetCookie === "function" ? getSetCookie.call(headers) : [];
  if (setCookies.length > 0) {
    headers.delete("set-cookie");
    for (const cookie of setCookies) {
      headers.append("Set-Cookie", normalizeAuthSetCookie(cookie));
    }
  }

  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}