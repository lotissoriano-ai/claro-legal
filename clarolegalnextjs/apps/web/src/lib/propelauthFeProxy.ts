import { normalizeAuthSetCookie } from "@/lib/authCookies";
import { requireEnv } from "@/lib/requiredEnv";

/** PropelAuth fe/v3 upstream expects this cookie name (see @propelauth/nextjs feRouteHandler). */
const FE_REFRESH_COOKIE = "refresh_token";

/** Frontend API paths that work before a refresh cookie exists (PropelAuth fe v3). */
const PUBLIC_FE_SLUG_PREFIXES = [
  "login",
  "login_state",
  "signup",
  "forgot_password",
  "update_forgotten_password",
  "resend_email_confirmation",
  "passwordless",
];

export function propelAuthOrigin(): string {
  return requireEnv("NEXT_PUBLIC_AUTH_URL").replace(/\/$/, "");
}

export function isPublicFeSlug(slug: string): boolean {
  const root = slug.split("/")[0] ?? "";
  return PUBLIC_FE_SLUG_PREFIXES.some((prefix) => root === prefix || slug.startsWith(`${prefix}/`));
}

export function appendUpstreamCookies(response: Response, headers: Headers) {
  const setCookies =
    typeof (headers as Headers & { getSetCookie?: () => string[] }).getSetCookie === "function"
      ? (headers as Headers & { getSetCookie: () => string[] }).getSetCookie()
      : [];
  const legacy = response.headers.get("set-cookie");
  const all = legacy && setCookies.length === 0 ? [legacy] : setCookies;
  for (const cookie of all) {
    headers.append("Set-Cookie", normalizeAuthSetCookie(cookie));
  }
}

export function refreshCookieHeader(cookieValue: string | undefined): string | undefined {
  return cookieValue ? `${FE_REFRESH_COOKIE}=${cookieValue}` : undefined;
}