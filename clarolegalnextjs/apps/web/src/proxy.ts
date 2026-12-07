import { authMiddleware } from "@propelauth/nextjs/server/app-router";
import { rewriteResponseCookies } from "@/lib/authCookies";
import { rewriteHostedAuthRedirect } from "@/lib/hostedAuthRedirect";
import { shouldBypassAuthMiddleware } from "@/lib/publicPaths";
import { NextResponse, type NextRequest } from "next/server";

function forwardWithRequestUrl(request: NextRequest): NextResponse {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-middleware-request-url", request.url);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  function finish(response: Response): Response {
    const rewritten = rewriteResponseCookies(response);
    if (rewritten instanceof NextResponse) {
      return rewriteHostedAuthRedirect(request, rewritten);
    }
    return rewritten;
  }

  if (shouldBypassAuthMiddleware(pathname)) {
    return finish(forwardWithRequestUrl(request));
  }

  try {
    const response = await authMiddleware(request);
    return finish(response);
  } catch {
    // Stale __pa_* cookies must not turn navigation or /api/auth/* into opaque 500s.
    return finish(forwardWithRequestUrl(request));
  }
}

export const config = {
  matcher: ["/api/auth/(.*)", "/((?!_next/static|_next/image|favicon.ico|api/health).*)"],
};