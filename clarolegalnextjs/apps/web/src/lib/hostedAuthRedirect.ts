import { type NextRequest, NextResponse } from "next/server";

const HOSTED_AUTH = /propelauth(test)?\.com/i;

function allowHostedRedirect(request: NextRequest): boolean {
  if (request.nextUrl.pathname === "/api/auth/callback") {
    return true;
  }
  if (!request.nextUrl.pathname.startsWith("/api/auth/")) {
    return false;
  }
  return (
    request.nextUrl.searchParams.get("sso") === "1" ||
    request.nextUrl.searchParams.get("mode") === "hosted"
  );
}

/** Do not rewrite PropelAuth authorize/callback hops required for silent SSO. */
export function rewriteHostedAuthRedirect(request: NextRequest, response: NextResponse): NextResponse {
  if (response.status < 300 || response.status >= 400) {
    return response;
  }
  const location = response.headers.get("location");
  if (!location || !HOSTED_AUTH.test(location)) {
    return response;
  }
  if (allowHostedRedirect(request)) {
    return response;
  }
  return response;
}