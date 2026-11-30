import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { NextResponse, type NextRequest } from "next/server";
import { requireAppOrigin, requireEnv } from "@/lib/requiredEnv";

const caseApiUrl = requireEnv("CASE_API_URL");
const accessApiUrl = requireEnv("ACCESS_API_URL");
const appOrigin = requireAppOrigin();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UPSTREAM_TIMEOUT_MS = 10_000;
const MAX_BODY_BYTES = 256 * 1024;

export const CSRF_HEADER = "x-claro-csrf";

function failure(status: number, code: string, message: string) {
  return NextResponse.json(
    { error: { code, message, field_errors: [] } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * Writes must come from this app: the Origin must match and the custom header
 * must be present (a cross-site form cannot set it, and cross-site fetch
 * cannot send it without a CORS preflight this app never approves).
 */
function sameOrigin(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    return false;
  }
  return request.headers.get("origin") === appOrigin && request.headers.get(CSRF_HEADER) === "1";
}

async function markQuestionnaireEngaged(token: string, matterId: string): Promise<void> {
  try {
    await fetch(`${accessApiUrl}/api/v1/matters/${matterId.toLowerCase()}/questionnaire-engaged`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    /* Case answers saved; case status refresh is best-effort. */
  }
}

export async function forwardToCase(
  request: NextRequest,
  matterId: string,
  path: string,
  method: "GET" | "POST" | "PATCH",
  options?: { body?: string; engageOnAnswerSave?: boolean },
): Promise<NextResponse> {
  if (!UUID.test(matterId)) {
    return failure(404, "MATTER_NOT_FOUND", "Case not found.");
  }
  if (method !== "GET" && !sameOrigin(request)) {
    return failure(403, "CSRF_REJECTED", "This request did not come from Claro Legal.");
  }
  const token = await getAccessTokenAsync();
  if (!token) {
    return failure(401, "NOT_AUTHENTICATED", "Sign in again.");
  }
  let body: string | undefined;
  if (method !== "GET") {
    body = options?.body ?? (await request.text());
    if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) {
      return failure(413, "REQUEST_TOO_LARGE", "Too much was sent at once.");
    }
  }
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (body) {
    headers["Content-Type"] = "application/json";
  }
  let upstream: Response;
  try {
    upstream = await fetch(`${caseApiUrl}/api/v1/matters/${matterId.toLowerCase()}${path}`, {
      method,
      headers,
      body: body || undefined,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return failure(504, "UPSTREAM_TIMEOUT", "The server took too long. Your answers will be retried.");
    }
    return failure(503, "DEPENDENCY_UNAVAILABLE", "The case service is unavailable.");
  }
  if (upstream.status >= 300 && upstream.status < 400) {
    return failure(503, "DEPENDENCY_UNAVAILABLE", "The case service is unavailable.");
  }
  const text = await upstream.text();
  if (options?.engageOnAnswerSave && upstream.ok && body) {
    try {
      const parsed = JSON.parse(body) as { changes?: unknown[] };
      if (Array.isArray(parsed.changes) && parsed.changes.length > 0) {
        await markQuestionnaireEngaged(token, matterId);
      }
    } catch {
      /* ignore malformed body after successful save */
    }
  }
  return new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

const UUID_PART = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const ADMIN_PATH = new RegExp(
  "^questionnaires/[a-z][a-z0-9_]{1,62}/drafts$"
  + `|^drafts/${UUID_PART}/questions$`
  + `|^drafts/${UUID_PART}/questions/reorder$`
  + `|^drafts/${UUID_PART}/title$`
  + `|^drafts/${UUID_PART}/questions/[a-z][a-z0-9_]{1,62}$`
  + `|^drafts/${UUID_PART}/questions/[a-z][a-z0-9_]{1,62}/remove$`
  + `|^drafts/${UUID_PART}/(validate|preview|publish|discard)$`
  + `|^questionnaire-versions/${UUID_PART}/customer-approvals$`
  + `|^matters/${UUID_PART}/test-designation$`
  + `|^matters/${UUID_PART}/test-binding$`
  + `|^customer-approvals/${UUID_PART}/withdraw$`
  + `|^matters/${UUID_PART}/answers$`
  + `|^matters/${UUID_PART}/answers/[a-z][a-z0-9_]{1,62}/reveal$`,
);
const IDEMPOTENCY = /^[A-Za-z0-9_-]{8,200}$/;

/** Staff questionnaire drafts. The path is allow-listed; the Case API checks the permission. */
export async function forwardAdmin(request: NextRequest, path: string): Promise<NextResponse> {
  if (!ADMIN_PATH.test(path)) {
    return failure(404, "NOT_FOUND", "This page could not be found.");
  }
  if (request.method !== "POST" || !sameOrigin(request)) {
    return failure(403, "CSRF_REJECTED", "This request did not come from Claro Legal.");
  }
  const token = await getAccessTokenAsync();
  if (!token) {
    return failure(401, "NOT_AUTHENTICATED", "Sign in again.");
  }
  const body = await request.text();
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) {
    return failure(413, "REQUEST_TOO_LARGE", "Too much was sent at once.");
  }
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  const idempotency = request.headers.get("idempotency-key");
  if (idempotency) {
    if (!IDEMPOTENCY.test(idempotency)) {
      return failure(400, "INVALID_REQUEST", "The idempotency key is not valid.");
    }
    headers["Idempotency-Key"] = idempotency;
  }
  let upstream: Response;
  try {
    upstream = await fetch(`${caseApiUrl}/api/v1/admin/${path}`, {
      method: "POST",
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return failure(504, "UPSTREAM_TIMEOUT", "The server took too long.");
    }
    return failure(503, "DEPENDENCY_UNAVAILABLE", "The case service is unavailable.");
  }
  if (upstream.status >= 300 && upstream.status < 400) {
    return failure(503, "DEPENDENCY_UNAVAILABLE", "The case service is unavailable.");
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
