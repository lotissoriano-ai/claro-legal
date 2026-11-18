import { NextResponse } from "next/server";
import { allowInsecureAuthCookies, normalizeAuthSetCookie } from "@/lib/authCookies";
import { requireEnv } from "@/lib/requiredEnv";

const ACCESS = "__pa_at";
const REFRESH = "__pa_rt";
const ACTIVE_ORG = "__pa_org_id";

function sameSite(): "lax" | "strict" | "none" {
  const override = process.env.PROPELAUTH_SAME_SITE_COOKIE_OVERRIDE?.trim();
  if (override === "none" || override === "strict" || override === "lax") {
    return override;
  }
  return "lax";
}

function authOrigin(): string {
  return requireEnv("NEXT_PUBLIC_AUTH_URL").replace(/\/$/, "");
}

function redirectUri(): string {
  return requireEnv("PROPELAUTH_REDIRECT_URI");
}

type RefreshResult =
  | { ok: true; accessToken: string; refreshToken: string }
  | { ok: false; status: number; detail: string };

function randomState(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function parseBackendRefreshResponse(response: Response): Promise<RefreshResult> {
  const text = await response.text();
  if (!response.ok) {
    return { ok: false, status: response.status, detail: text.slice(0, 300) };
  }
  let data: { refresh_token?: string; access_token?: { access_token?: string } | string };
  try {
    data = JSON.parse(text) as typeof data;
  } catch {
    return { ok: false, status: 500, detail: "invalid_refresh_json" };
  }
  const accessBlock = data.access_token;
  const accessToken =
    typeof accessBlock === "string"
      ? accessBlock
      : typeof accessBlock?.access_token === "string"
        ? accessBlock.access_token
        : undefined;
  const nextRefresh = typeof data.refresh_token === "string" ? data.refresh_token : undefined;
  if (!accessToken || !nextRefresh) {
    return { ok: false, status: 500, detail: "refresh_payload_missing_tokens" };
  }
  return { ok: true, accessToken, refreshToken: nextRefresh };
}

async function exchangeSsrCode(code: string): Promise<RefreshResult> {
  const origin = authOrigin();
  const apiKey = requireEnv("PROPELAUTH_API_KEY");
  const uri = redirectUri();
  const response = await fetch(`${origin}/propelauth/ssr/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ redirect_uri: uri, code }),
    cache: "no-store",
  });
  const text = await response.text();
  if (!response.ok) {
    return { ok: false, status: response.status, detail: text.slice(0, 300) };
  }
  let data: { access_token?: string; refresh_token?: string };
  try {
    data = JSON.parse(text) as typeof data;
  } catch {
    return { ok: false, status: 500, detail: "invalid_token_json" };
  }
  if (!data.access_token || !data.refresh_token) {
    return { ok: false, status: 500, detail: "token_payload_missing" };
  }
  return { ok: true, accessToken: data.access_token, refreshToken: data.refresh_token };
}

/** FE browsing cookies cannot use backend refresh; use SSR OAuth authorize + token (same as hosted login). */
async function exchangeFeSessionForSsr(feCookieHeader: string, feRefresh: string): Promise<RefreshResult> {
  const origin = authOrigin();
  const uri = redirectUri();
  const state = randomState();
  const params = new URLSearchParams({
    redirect_uri: uri,
    state,
    signup: "false",
  });
  const cookie = feCookieHeader || `refresh_token=${feRefresh}`;

  let currentUrl = `${origin}/propelauth/ssr/authorize?${params.toString()}`;
  for (let hop = 0; hop < 10; hop += 1) {
    const response = await fetch(currentUrl, {
      method: "GET",
      headers: { cookie },
      redirect: "manual",
      cache: "no-store",
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        return { ok: false, status: 502, detail: "oauth_redirect_missing_location" };
      }
      const nextUrl = new URL(location, currentUrl).toString();
      try {
        const callback = new URL(nextUrl);
        const code = callback.searchParams.get("code");
        if (code) {
          return exchangeSsrCode(code);
        }
      } catch {
        /* follow redirect chain */
      }
      currentUrl = nextUrl;
      continue;
    }

    return { ok: false, status: response.status, detail: `oauth_authorize_status_${response.status}` };
  }
  return { ok: false, status: 502, detail: "oauth_authorize_no_code" };
}

async function refreshWithPropelAuth(refreshToken: string, activeOrgId?: string): Promise<RefreshResult> {
  const apiKey = requireEnv("PROPELAUTH_API_KEY");
  const origin = authOrigin();
  const query = new URLSearchParams();
  if (activeOrgId) {
    query.set("with_active_org_support", "true");
    query.set("active_org_id", activeOrgId);
  }

  const response = await fetch(`${origin}/api/backend/v1/refresh_token?${query.toString()}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
  });
  return parseBackendRefreshResponse(response);
}

export function appendSessionCookies(
  headers: Headers,
  tokens: { accessToken: string; refreshToken: string },
  activeOrgId?: string,
) {
  const site = sameSite();
  const secure = allowInsecureAuthCookies() ? "" : "; Secure";
  headers.append(
    "Set-Cookie",
    normalizeAuthSetCookie(`${ACCESS}=${tokens.accessToken}; Path=/; HttpOnly${secure}; SameSite=${site}`),
  );
  headers.append(
    "Set-Cookie",
    normalizeAuthSetCookie(`${REFRESH}=${tokens.refreshToken}; Path=/; HttpOnly${secure}; SameSite=${site}`),
  );
  if (activeOrgId) {
    headers.append(
      "Set-Cookie",
      normalizeAuthSetCookie(`${ACTIVE_ORG}=${activeOrgId}; Path=/; HttpOnly${secure}; SameSite=${site}`),
    );
  }
}

export function appendSessionCookiesToResponse(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string },
  activeOrgId?: string,
) {
  const jar = new Headers();
  appendSessionCookies(jar, tokens, activeOrgId);
  const getSetCookie = (jar as Headers & { getSetCookie?: () => string[] }).getSetCookie;
  const setCookies = typeof getSetCookie === "function" ? getSetCookie.call(jar) : [];
  for (const cookie of setCookies) {
    response.headers.append("Set-Cookie", cookie);
  }
}

export async function mintSsrSessionTokens(
  feRefresh: string,
  activeOrgId?: string,
  feCookieHeader?: string,
) {
  const backend = await refreshWithPropelAuth(feRefresh, activeOrgId);
  if (backend.ok) {
    return backend;
  }

  const oauth = await exchangeFeSessionForSsr(feCookieHeader ?? "", feRefresh);
  if (oauth.ok) {
    return oauth;
  }

  console.warn(
    "propelauth session mint failed",
    { backend: backend.detail, oauth: oauth.detail },
  );
  return null;
}

/** After fe/v3 password login, mint Next.js SSR cookies from the refresh token. */
export async function establishSessionFromRefresh(
  refreshToken: string,
  activeOrgId?: string,
  feCookieHeader?: string,
): Promise<NextResponse> {
  const tokens = await mintSsrSessionTokens(refreshToken, activeOrgId, feCookieHeader);
  if (!tokens) {
    return NextResponse.json({ error: "session_refresh_failed" }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true }, { status: 200, headers: { "Cache-Control": "no-store" } });
  appendSessionCookiesToResponse(response, tokens, activeOrgId);
  return response;
}