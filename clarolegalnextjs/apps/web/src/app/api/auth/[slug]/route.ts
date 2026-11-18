import { getRouteHandlers } from "@propelauth/nextjs/server/app-router";
import { rewriteResponseCookies } from "@/lib/authCookies";
import { requireAppOrigin } from "@/lib/requiredEnv";
import { defaultDashboardPath, localeFromPath, signInPath } from "@/lib/signIn";
import { type NextRequest, NextResponse } from "next/server";

const routeHandlers = getRouteHandlers({
  postLoginRedirectPathFn: () => signInPath("en", defaultDashboardPath("en")),
});

export async function GET(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (slug === "login") {
    const rawReturn = req.nextUrl.searchParams.get("return_to_path");
    const locale = localeFromPath(rawReturn ?? "/en/dashboard");
    const returnTo = rawReturn ?? defaultDashboardPath(locale);
    const hint = req.nextUrl.searchParams.get("login_hint");
    const target = new URL(signInPath(locale, returnTo, hint), requireAppOrigin());
    return NextResponse.redirect(target);
  }
  const response = await routeHandlers.getRouteHandlerAsync(req, context);
  return rewriteResponseCookies(response);
}

export async function POST(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const response = await routeHandlers.postRouteHandlerAsync(req, context);
  return rewriteResponseCookies(response);
}