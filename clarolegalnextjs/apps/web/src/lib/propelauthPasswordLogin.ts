import {
  cookieHeaderFromSetCookies,
  extractRefreshTokenFromPayload,
  extractRefreshTokenFromSetCookies,
} from "@/lib/propelauthFeTokens";
import { requireAppOrigin } from "@/lib/requiredEnv";
import { requireEnv } from "@/lib/requiredEnv";

export async function propelAuthPasswordLogin(email: string, password: string) {
  const authHost = requireEnv("NEXT_PUBLIC_AUTH_URL").replace(/\/$/, "");
  const appOrigin = requireAppOrigin();
  const response = await fetch(`${authHost}/api/fe/v3/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": "-.-",
      Origin: appOrigin,
      Referer: `${appOrigin}/en/sign-in`,
    },
    body: JSON.stringify({ email: email.trim(), password }),
    cache: "no-store",
  });

  const text = await response.text();
  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(text) as Record<string, unknown>;
  } catch {
    payload = {};
  }

  const refreshToken =
    extractRefreshTokenFromSetCookies(response.headers) ?? extractRefreshTokenFromPayload(payload);

  return {
    ok: response.ok,
    status: response.status,
    payload,
    refreshToken,
    feCookieHeader: cookieHeaderFromSetCookies(response.headers),
    raw: text,
  };
}