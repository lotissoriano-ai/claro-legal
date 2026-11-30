import { extractRefreshTokenFromPayload } from "@/lib/propelauthFeTokens";

/** Session comes only from PropelAuth (fe login + authorize/callback), not server-only mint. */
export function usePropelAuthOnlyLogin(): boolean {
  const flag = process.env.NEXT_PUBLIC_CLARO_PROPELAUTH_ONLY_LOGIN?.trim().toLowerCase();
  if (flag === "0" || flag === "false") {
    return false;
  }
  if (flag === "1" || flag === "true") {
    return true;
  }
  return true;
}

export function propelAuthPublicOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_AUTH_URL?.trim();
  if (!raw) {
    throw new Error("NEXT_PUBLIC_AUTH_URL unset");
  }
  return raw.replace(/\/$/, "");
}

export type BrowserFeLoginResult =
  | { ok: true; loginState: string; refreshToken?: string }
  | {
      ok: false;
      status: number;
      loginState?: string;
      payload: Record<string, unknown>;
    };

/** IdP fe/v3 login in the browser (cookies on NEXT_PUBLIC_AUTH_URL). */
export async function browserPropelAuthPasswordLogin(
  email: string,
  password: string,
): Promise<BrowserFeLoginResult> {
  const origin = propelAuthPublicOrigin();
  const response = await fetch(`${origin}/api/fe/v3/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": "-.-",
    },
    body: JSON.stringify({ email: email.trim(), password }),
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  const loginState = typeof payload.login_state === "string" ? payload.login_state : undefined;
  if (!response.ok) {
    return { ok: false, status: response.status, loginState, payload };
  }
  if (loginState !== "Finished") {
    return { ok: false, status: response.status, loginState, payload };
  }
  const refreshToken = extractRefreshTokenFromPayload(payload);
  return { ok: true, loginState, refreshToken };
}
