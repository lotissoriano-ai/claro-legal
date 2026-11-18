import { authMiddleware } from "@propelauth/nextjs/server/app-router";
import { rewriteResponseCookies } from "@/lib/authCookies";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.includes("/auth/launch")) {
    return NextResponse.next();
  }
  const response = await authMiddleware(request);
  return rewriteResponseCookies(response);
}

export const config = {
  matcher: ["/api/auth/(.*)", "/((?!_next/static|_next/image|favicon.ico|api/health).*)"],
};
