import { rewriteResponseCookies } from "@/lib/authCookies";
import {
  cookieHeaderFromSetCookies,
  extractRefreshTokenFromPayload,
  extractRefreshTokenFromSetCookies,
  readRefreshFromRequestCookies,
} from "@/lib/propelauthFeTokens";
import { appendUpstreamCookies, isPublicFeSlug, propelAuthOrigin, refreshCookieHeader } from "@/lib/propelauthFeProxy";
import { appendSessionCookiesToResponse, mintSsrSessionTokens } from "@/lib/propelauthSession";
import { type NextRequest, NextResponse } from "next/server";

async function proxy(req: NextRequest, slugParts: string[]): Promise<NextResponse> {
  const slug = slugParts.map((part) => decodeURIComponent(part)).join("/");
  if (!slug) {
    return new NextResponse(null, { status: 404 });
  }

  const csrf = req.headers.get("X-CSRF-Token") ?? req.headers.get("x-csrf-token");
  const contentType = req.headers.get("Content-Type") ?? req.headers.get("content-type");
  if (!csrf) {
    return new NextResponse(null, { status: 401 });
  }
  if (req.method !== "GET" && req.method !== "HEAD" && !contentType) {
    return new NextResponse(null, { status: 401 });
  }

  const refreshToken = readRefreshFromRequestCookies((name) => req.cookies.get(name));
  if (!refreshToken && !isPublicFeSlug(slug)) {
    return new NextResponse(null, { status: 401 });
  }

  const url = `${propelAuthOrigin()}/api/fe/v3/${slug}`;
  const headers: Record<string, string> = {
    "X-CSRF-Token": csrf,
  };
  if (contentType) {
    headers["Content-Type"] = contentType;
  }
  const cookie = refreshCookieHeader(refreshToken);
  if (cookie) {
    headers.cookie = cookie;
  }

  let body: string | undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    body = await req.text();
  }

  const upstream = await fetch(url, {
    method: req.method,
    headers,
    body,
    cache: "no-store",
  });

  const text = await upstream.text();
  const out = new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  });
  appendUpstreamCookies(upstream, out.headers);

  const sessionSlugs = new Set(["login", "update_forgotten_password"]);
  if (sessionSlugs.has(slug) && upstream.ok) {
    let payload: unknown = {};
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = {};
    }
  const loginState = (payload as { login_state?: string }).login_state;
    if (loginState === "Finished") {
      const feRefresh =
        extractRefreshTokenFromSetCookies(upstream.headers) ??
        extractRefreshTokenFromPayload(payload) ??
        extractRefreshTokenFromSetCookies(out.headers);
      if (feRefresh) {
        const tokens = await mintSsrSessionTokens(
          feRefresh,
          undefined,
          cookieHeaderFromSetCookies(upstream.headers) ?? cookieHeaderFromSetCookies(out.headers),
        );
        if (tokens) {
          appendSessionCookiesToResponse(out, tokens);
        }
      }
    }
  }

  return rewriteResponseCookies(out);
}

export async function GET(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await context.params;
  return proxy(req, slug);
}

export async function POST(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await context.params;
  return proxy(req, slug);
}