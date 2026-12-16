import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { type NextRequest, NextResponse } from "next/server";
import { requireAppOrigin, requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");
const appOrigin = requireAppOrigin();

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOPICS = new Set(["access", "questionnaire", "documents", "billing", "other"]);
const SOURCES = new Set(["public", "client", "firm"]);

function failure(status: number, code: string, message: string) {
  return NextResponse.json(
    { error: { code, message, field_errors: [] } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function ingestSecret(): string | null {
  return (
    process.env.SUPPORT_CALLBACK_INGEST_SECRET?.trim() ||
    process.env.AUTH_AUDIT_INGEST_SECRET?.trim() ||
    null
  );
}

export async function POST(request: NextRequest) {
  if (request.headers.get("x-claro-csrf") !== "1") {
    return failure(403, "CSRF_REJECTED", "This request did not come from Claro Legal.");
  }
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    return failure(403, "CSRF_REJECTED", "This request did not come from Claro Legal.");
  }
  const origin = request.headers.get("origin");
  if (origin && origin !== appOrigin) {
    return failure(403, "CSRF_REJECTED", "This request did not come from Claro Legal.");
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return failure(400, "INVALID_BODY", "The request body is not valid JSON.");
  }

  const topic = String(payload.topic ?? "").trim().toLowerCase();
  const contactName = String(payload.contact_name ?? "").trim();
  const contactEmail = String(payload.contact_email ?? "").trim();
  const message = String(payload.message ?? "").trim();
  if (!TOPICS.has(topic) || !contactName || !contactEmail.includes("@") || message.length < 10) {
    return failure(422, "INVALID_REQUEST", "Check the form and try again.");
  }
  const sourcePortal = String(payload.source_portal ?? "public").trim().toLowerCase();
  if (!SOURCES.has(sourcePortal)) {
    return failure(422, "INVALID_REQUEST", "Check the form and try again.");
  }
  const matterRaw = String(payload.matter_id ?? "").trim();
  if (matterRaw && !UUID.test(matterRaw)) {
    return failure(422, "INVALID_REQUEST", "The case id is not valid.");
  }

  const body = {
    topic,
    contact_name: contactName,
    contact_email: contactEmail,
    message,
    wants_callback: Boolean(payload.wants_callback),
    contact_phone: payload.contact_phone ? String(payload.contact_phone).trim().slice(0, 40) : undefined,
    callback_note: payload.callback_note ? String(payload.callback_note).trim().slice(0, 300) : undefined,
    order_reference: payload.order_reference ? String(payload.order_reference).trim().slice(0, 80) : undefined,
    matter_id: matterRaw || undefined,
    locale: payload.locale ? String(payload.locale).trim().slice(0, 10) : undefined,
    source_portal: sourcePortal,
  };

  const token = await getAccessTokenAsync();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  let path = "/api/v1/support/callback-requests";

  if (token) {
    headers.Authorization = `Bearer ${token}`;
    path = "/api/v1/me/support/callback-requests";
  } else {
    const secret = ingestSecret();
    if (!secret) {
      return failure(503, "NOT_CONFIGURED", "Support requests are not configured.");
    }
    headers["x-support-callback-secret"] = secret;
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${accessApiUrl}${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return failure(503, "DEPENDENCY_UNAVAILABLE", "Support is temporarily unavailable.");
  }

  const text = await upstream.text();
  let parsed: { reference_code?: string; error?: { message?: string } } = {};
  try {
    parsed = JSON.parse(text) as typeof parsed;
  } catch {
    parsed = {};
  }
  if (!upstream.ok) {
    return failure(
      upstream.status >= 400 && upstream.status < 500 ? upstream.status : 503,
      "UPSTREAM_ERROR",
      parsed.error?.message ?? "Your request could not be sent.",
    );
  }
  return NextResponse.json(parsed, { status: 201, headers: { "Cache-Control": "no-store" } });
}