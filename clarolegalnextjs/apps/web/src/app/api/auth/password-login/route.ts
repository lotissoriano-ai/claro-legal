import { identityFingerprint, recordAuthEvent } from "@/lib/authAudit";
import { rewriteResponseCookies } from "@/lib/authCookies";
import { propelAuthPasswordLogin } from "@/lib/propelauthPasswordLogin";
import { appendSessionCookiesToResponse, mintSsrSessionTokens } from "@/lib/propelauthSession";
import { type NextRequest, NextResponse } from "next/server";

/** Server-only fallback (scripts/legacy). Prefer in-app fe login + `/api/auth/login?sso=1` callback. */
export async function POST(req: NextRequest) {
  let email = "";
  let password = "";
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    email = body.email?.trim() ?? "";
    password = body.password ?? "";
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!email || !password) {
    return NextResponse.json({ error: "missing_credentials" }, { status: 400 });
  }

  const login = await propelAuthPasswordLogin(email, password);
  if (!login.ok) {
    recordAuthEvent({
      method: "password_login",
      outcome: "failure",
      identityFingerprint: identityFingerprint(email),
      outcomeCode: "INVALID_CREDENTIALS",
    });
    return NextResponse.json(login.payload, { status: login.status });
  }

  const loginState = login.payload.login_state;
  if (loginState !== "Finished") {
    return NextResponse.json(login.payload, { status: 200 });
  }

  if (!login.refreshToken) {
    return NextResponse.json({ error: "missing_refresh_token", login_state: loginState }, { status: 502 });
  }

  const tokens = await mintSsrSessionTokens(login.refreshToken, undefined, login.feCookieHeader);
  if (!tokens) {
    recordAuthEvent({
      method: "password_login",
      outcome: "failure",
      identityFingerprint: identityFingerprint(email),
      outcomeCode: "SESSION_REFRESH_FAILED",
    });
    return NextResponse.json({ error: "session_refresh_failed", login_state: loginState }, { status: 401 });
  }

  recordAuthEvent({
    method: "password_login",
    outcome: "success",
    identityFingerprint: identityFingerprint(email),
  });

  const response = NextResponse.json({ login_state: "Finished" }, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
  appendSessionCookiesToResponse(response, tokens);
  return rewriteResponseCookies(response);
}