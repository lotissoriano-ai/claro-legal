import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { NextResponse, type NextRequest } from "next/server";
import { CSRF_HEADER } from "@/lib/caseBff";
import { requireAppOrigin, requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");
const appOrigin = requireAppOrigin();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDEMPOTENCY = /^[A-Za-z0-9_-]{8,200}$/;
const TIMEOUT_MS = 15_000;
const ARCHIVE_TIMEOUT_MS = 60_000;
const HEADERS = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

function failure(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message, field_errors: [] } }, { status, headers: HEADERS });
}

/** Read per request: the site still builds and runs where the documents service is not deployed. */
function documentsUrl(matterId: string): string | null {
  const base = process.env.DOCUMENTS_API_URL?.trim().replace(/\/+$/, "");
  return base ? `${base}/api/v1/cases/${matterId.toLowerCase()}/documents` : null;
}

function sameOrigin(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  return request.headers.get("origin") === appOrigin && request.headers.get(CSRF_HEADER) === "1";
}

async function call(
  url: string,
  token: string,
  init?: { method?: string; headers?: Record<string, string>; timeoutMs?: number },
) {
  try {
    const response = await fetch(url, {
      method: init?.method ?? "GET",
      headers: { Authorization: `Bearer ${token}`, ...init?.headers },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(init?.timeoutMs ?? TIMEOUT_MS),
    });
    return response.status >= 300 && response.status < 400 ? null : response;
  } catch {
    return null;
  }
}

async function passJson(response: Response | null) {
  if (!response) return failure(503, "DEPENDENCY_UNAVAILABLE", "The documents service is unavailable.");
  return new NextResponse(await response.text(), {
    status: response.status,
    headers: { ...HEADERS, "Content-Type": response.headers.get("content-type") ?? "application/json" },
  });
}

async function prepare(matterId: string): Promise<{ url: string; token: string } | NextResponse> {
  if (!UUID.test(matterId)) return failure(404, "MATTER_NOT_FOUND", "Case not found.");
  const url = documentsUrl(matterId);
  if (!url) return failure(503, "DOCUMENTS_NOT_CONFIGURED", "The documents service is not available yet.");
  const token = await getAccessTokenAsync();
  return token ? { url, token } : failure(401, "NOT_AUTHENTICATED", "Sign in again.");
}

export async function listDocuments(matterId: string): Promise<NextResponse> {
  const ready = await prepare(matterId);
  return ready instanceof NextResponse ? ready : passJson(await call(ready.url, ready.token));
}

/** Confirms the answers are complete with the Access API, then queues the documents. */
export async function generateDocuments(request: NextRequest, matterId: string): Promise<NextResponse> {
  if (!sameOrigin(request)) return failure(403, "CSRF_REJECTED", "This request did not come from Claro Legal.");
  const key = request.headers.get("idempotency-key") ?? "";
  if (!IDEMPOTENCY.test(key)) return failure(400, "INVALID_REQUEST", "The idempotency key is not valid.");
  const ready = await prepare(matterId);
  if (ready instanceof NextResponse) return ready;
  const submitted = await call(`${accessApiUrl}/api/v1/matters/${matterId.toLowerCase()}/submit`, ready.token, {
    method: "POST",
  });
  if (!submitted?.ok) return passJson(submitted);
  return passJson(
    await call(`${ready.url}/generate`, ready.token, { method: "POST", headers: { "Idempotency-Key": key } }),
  );
}

export async function downloadAllDocuments(matterId: string): Promise<NextResponse> {
  const ready = await prepare(matterId);
  if (ready instanceof NextResponse) return ready;
  const response = await call(`${ready.url}/download`, ready.token, { timeoutMs: ARCHIVE_TIMEOUT_MS });
  if (!response?.ok) return passJson(response);
  return new NextResponse(response.body, {
    headers: {
      ...HEADERS,
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="court_forms.zip"',
    },
  });
}

export async function downloadDocument(matterId: string, documentId: string): Promise<NextResponse> {
  if (!UUID.test(documentId)) return failure(404, "DOCUMENT_NOT_FOUND", "Document not found.");
  const ready = await prepare(matterId);
  if (ready instanceof NextResponse) return ready;
  const response = await call(`${ready.url}/${documentId.toLowerCase()}/download`, ready.token);
  if (!response?.ok) return passJson(response);
  if (response.headers.get("content-type")?.startsWith("application/pdf")) {
    return new NextResponse(response.body, {
      headers: {
        ...HEADERS,
        "Content-Type": "application/pdf",
        "Content-Disposition": response.headers.get("content-disposition") ?? "attachment",
      },
    });
  }
  const { download_url: url } = (await response.json()) as { download_url?: string };
  if (!url?.startsWith("https://")) return failure(503, "STORAGE_FAILED", "The document could not be read.");
  return NextResponse.redirect(url, { status: 302, headers: { ...HEADERS, "Referrer-Policy": "no-referrer" } });
}
