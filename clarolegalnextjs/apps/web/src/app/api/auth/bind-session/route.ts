import { anonymousFingerprint, recordAuthEvent } from "@/lib/authAudit";
import { readRefreshFromRequestCookies } from "@/lib/propelauthFeTokens";
import { establishSessionFromRefresh } from "@/lib/propelauthSession";
import { type NextRequest, NextResponse } from "next/server";

const ACTIVE_ORG = "__pa_org_id";

/** Fallback: mint SSR session cookies after custom fe/v3 login. */
export async function POST(req: NextRequest) {
  let refreshToken = readRefreshFromRequestCookies((name) => req.cookies.get(name));
  if (!refreshToken) {
    try {
      const body = (await req.json()) as { refresh_token?: string };
      refreshToken = body.refresh_token?.trim();
    } catch {
      /* no body */
    }
  }
  if (!refreshToken) {
    recordAuthEvent({
      method: "session_bind",
      outcome: "failure",
      identityFingerprint: anonymousFingerprint,
      outcomeCode: "MISSING_REFRESH",
    });
    return new NextResponse(null, { status: 401 });
  }
  const activeOrgId = req.cookies.get(ACTIVE_ORG)?.value;
  const response = await establishSessionFromRefresh(refreshToken, activeOrgId);
  recordAuthEvent({
    method: "session_bind",
    outcome: response.status < 400 ? "success" : "failure",
    identityFingerprint: anonymousFingerprint,
    outcomeCode: response.status < 400 ? undefined : "SESSION_BIND_FAILED",
  });
  return response;
}