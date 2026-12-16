import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { NextResponse, type NextRequest } from "next/server";
import { requireAppOrigin, requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");
const appOrigin = requireAppOrigin();
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const USER_READ = new RegExp(`^users/${UUID}$`);
const WEBHOOK_READ = new RegExp(`^commerce/webhooks/${UUID}$`);
const SUPPORT_READ = new RegExp(`^support/requests/${UUID}$`);
const ACCESS_PATH = new RegExp(
  `^users$`
  + `|^users/${UUID}/(suspend|reactivate|password-reset|delete)$`
  + `|^firms/${UUID}/(suspend|reactivate)$`
  + `|^firms/${UUID}/members/${UUID}/(revoke|reinstate|role)$`
  + `|^entitlements/${UUID}/adjustments$`
  + `|^staff/roles$`
  + `|^staff/roles/${UUID}/revoke$`
  + `|^role-permissions/[a-z][a-z0-9_]+$`
  + `|^role-definitions$`
  + `|^support/requests/${UUID}$`
  + `|^notifications/settings$`,
);
const IDEMPOTENCY = /^[A-Za-z0-9_-]{8,200}$/;

function failure(status: number, code: string, message: string) {
  return NextResponse.json(
    { error: { code, message, field_errors: [] } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function sameOrigin(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    return false;
  }
  return request.headers.get("origin") === appOrigin && request.headers.get("x-claro-csrf") === "1";
}

/** A same-page GET often omits Origin. The custom header still cannot be set cross-site. */
function sameAppRead(request: NextRequest): boolean {
  if (request.headers.get("x-claro-csrf") !== "1") {
    return false;
  }
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    return false;
  }
  const origin = request.headers.get("origin");
  if (origin) {
    return origin === appOrigin;
  }
  return site === "same-origin";
}

/** Read one admin record for a same-origin modal (user detail, webhook delivery, …). Access API checks permission. */
export async function readAccess(request: NextRequest, path: string): Promise<NextResponse> {
  if (!USER_READ.test(path) && !WEBHOOK_READ.test(path) && !SUPPORT_READ.test(path)) {
    return failure(404, "NOT_FOUND", "This page could not be found.");
  }
  if (!sameAppRead(request)) {
    return failure(403, "CSRF_REJECTED", "This request did not come from Claro Legal.");
  }
  const token = await getAccessTokenAsync();
  if (!token) {
    return failure(401, "NOT_AUTHENTICATED", "Sign in again.");
  }
  let upstream: Response;
  try {
    upstream = await fetch(`${accessApiUrl}/api/v1/admin/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return failure(504, "UPSTREAM_TIMEOUT", "The server took too long.");
    }
    return failure(503, "DEPENDENCY_UNAVAILABLE", "The access service is unavailable.");
  }
  if (upstream.status >= 300 && upstream.status < 400) {
    return failure(503, "DEPENDENCY_UNAVAILABLE", "The access service is unavailable.");
  }
  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Staff account, firm, entitlement and role writes. The Access API checks the permission. */
export async function forwardAccess(
  request: NextRequest,
  path: string,
  method: "POST" | "PUT" | "DELETE" = "POST",
): Promise<NextResponse> {
  if (!ACCESS_PATH.test(path)) {
    return failure(404, "NOT_FOUND", "This page could not be found.");
  }
  if (request.method !== method || !sameOrigin(request)) {
    return failure(403, "CSRF_REJECTED", "This request did not come from Claro Legal.");
  }
  const idempotency = request.headers.get("idempotency-key");
  if (!idempotency || !IDEMPOTENCY.test(idempotency)) {
    return failure(400, "IDEMPOTENCY_KEY_REQUIRED", "This action needs an idempotency key.");
  }
  const token = await getAccessTokenAsync();
  if (!token) {
    return failure(401, "NOT_AUTHENTICATED", "Sign in again.");
  }
  const body = await request.text();
  if (new TextEncoder().encode(body).length > 64 * 1024) {
    return failure(413, "REQUEST_TOO_LARGE", "Too much was sent at once.");
  }
  let upstream: Response;
  try {
    upstream = await fetch(`${accessApiUrl}/api/v1/admin/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotency,
      },
      body,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return failure(504, "UPSTREAM_TIMEOUT", "The server took too long.");
    }
    return failure(503, "DEPENDENCY_UNAVAILABLE", "The access service is unavailable.");
  }
  if (upstream.status >= 300 && upstream.status < 400) {
    return failure(503, "DEPENDENCY_UNAVAILABLE", "The access service is unavailable.");
  }
  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
