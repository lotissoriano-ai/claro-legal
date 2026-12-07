import { getRouteHandlers, getUser } from "@propelauth/nextjs/server/app-router";
import { rewriteResponseCookies } from "@/lib/authCookies";
import { requireAppOrigin } from "@/lib/requiredEnv";
import { appendAuthToastToRedirect } from "@/lib/authRedirectToast";
import { rewriteHostedAuthRedirect } from "@/lib/hostedAuthRedirect";
import { shouldUsePropelAuthAuthorize } from "@/lib/ssoCheck";
import { defaultDashboardPath, localeFromPath, signInPath } from "@/lib/signIn";
import { type NextRequest, NextResponse } from "next/server";

function postLoginRedirectPath(): string {
  const override = process.env.CLARO_SSO_POST_LOGIN?.trim();
  if (override?.startsWith("/")) {
    return override;
  }
  return defaultDashboardPath("en");
}

const routeHandlers = getRouteHandlers({
  postLoginRedirectPathFn: postLoginRedirectPath,
});

export async function GET(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (slug === "login") {
    const forceLocal = req.nextUrl.searchParams.get("local") === "1";
    const explicitSso =
      req.nextUrl.searchParams.get("sso") === "1" || req.nextUrl.searchParams.get("mode") === "hosted";
    const rawReturn = req.nextUrl.searchParams.get("return_to_path");
    const locale = localeFromPath(rawReturn ?? "/en/dashboard");
    const returnTo = rawReturn ?? defaultDashboardPath(locale);

    const appOrigin = requireAppOrigin();
    if (!forceLocal && (await getUser())) {
      return NextResponse.redirect(new URL(returnTo, appOrigin));
    }

    const fromAppGate = Boolean(rawReturn?.startsWith("/"));
    if (
      !forceLocal &&
      fromAppGate &&
      !shouldUsePropelAuthAuthorize(forceLocal, explicitSso)
    ) {
      const hint = req.nextUrl.searchParams.get("login_hint");
      const target = new URL(signInPath(locale, returnTo, hint), appOrigin);
      return NextResponse.redirect(target);
    }
  }
  const response = await routeHandlers.getRouteHandlerAsync(req, context);
  const out = rewriteResponseCookies(response);
  if (out instanceof NextResponse) {
    const hosted = rewriteHostedAuthRedirect(req, out);
    if (slug === "callback") {
      return appendAuthToastToRedirect(req, hosted, "signed_in_sso");
    }
    return hosted;
  }
  return out;
}

export async function POST(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const response = await routeHandlers.postRouteHandlerAsync(req, context);
  return rewriteResponseCookies(response);
}