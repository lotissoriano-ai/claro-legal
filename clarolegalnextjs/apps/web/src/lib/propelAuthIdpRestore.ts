import { extractRefreshTokenFromPayload } from "@/lib/propelauthFeTokens";
import { propelAuthPublicOrigin } from "@/lib/propelauthBrowserLogin";
import { propelAuthSsoLoginUrl } from "@/lib/ssoCheck";

const CSRF = "-.-";
const FINISHED = "Finished";

export type IdpRestoreOutcome =
  | { kind: "restored" }
  | { kind: "no_idp" }
  | { kind: "bind_failed" };

/** Read IdP session from PropelAuth (same tenant as shop + app). */
async function readIdpLoginState(): Promise<{ finished: boolean; refresh?: string }> {
  const origin = propelAuthPublicOrigin();
  try {
    const res = await fetch(`${origin}/api/fe/v3/login_state`, {
      method: "GET",
      credentials: "include",
      headers: { "X-CSRF-Token": CSRF },
      cache: "no-store",
    });
    if (!res.ok) {
      return { finished: false };
    }
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const loginState = typeof body.login_state === "string" ? body.login_state : "";
    const refresh = extractRefreshTokenFromPayload(body);
    if (loginState === FINISHED) {
      return { finished: true, refresh };
    }
    return { finished: false, refresh };
  } catch {
    return { finished: false };
  }
}

/** Mint localhost __pa_* from existing PropelAuth IdP session (no Woo-specific APIs). */
export async function tryRestorePropelAuthAppSession(): Promise<IdpRestoreOutcome> {
  const { finished, refresh } = await readIdpLoginState();
  if (!finished) {
    return { kind: "no_idp" };
  }
  if (!refresh) {
    return { kind: "bind_failed" };
  }
  const bind = await fetch("/api/auth/bind-session", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
    cache: "no-store",
  });
  if (!bind.ok) {
    return { kind: "bind_failed" };
  }
  const userinfo = await fetch("/api/auth/userinfo", { credentials: "include", cache: "no-store" });
  return userinfo.ok ? { kind: "restored" } : { kind: "bind_failed" };
}

export async function restorePropelAuthAppSession(): Promise<boolean> {
  const outcome = await tryRestorePropelAuthAppSession();
  return outcome.kind === "restored";
}

export function startPropelAuthSilentSso(returnToPath: string, loginHint?: string): void {
  window.location.assign(propelAuthSsoLoginUrl(returnToPath, loginHint));
}