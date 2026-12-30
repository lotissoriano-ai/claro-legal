import { type NextRequest, NextResponse } from "next/server";

/** Upstream Meta webhook lives on notification-service (not Access API). */
export function notificationServiceBaseUrl(): string {
  const configured = process.env.NOTIFICATION_SERVICE_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  return "http://localhost:8004";
}

const UPSTREAM_PATH = "/api/v1/webhooks/whatsapp";

export async function proxyMetaWhatsappWebhookGet(req: NextRequest): Promise<Response> {
  const upstream = new URL(`${notificationServiceBaseUrl()}${UPSTREAM_PATH}`);
  upstream.search = req.nextUrl.search;
  let res: Response;
  try {
    res = await fetch(upstream, { method: "GET", cache: "no-store" });
  } catch {
    return NextResponse.json(
      { error: "notification_service_unreachable", hint: "Start notification-service on port 8004" },
      { status: 503 },
    );
  }
  const body = await res.text();
  const contentType = res.headers.get("content-type") ?? "text/plain; charset=utf-8";
  return new Response(body, { status: res.status, headers: { "Content-Type": contentType } });
}

export async function proxyMetaWhatsappWebhookPost(req: NextRequest): Promise<Response> {
  const raw = await req.text();
  let res: Response;
  try {
    res = await fetch(`${notificationServiceBaseUrl()}${UPSTREAM_PATH}`, {
      method: "POST",
      headers: { "Content-Type": req.headers.get("content-type") ?? "application/json" },
      body: raw,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "notification_service_unreachable", hint: "Start notification-service on port 8004" },
      { status: 503 },
    );
  }
  const body = await res.text();
  const contentType = res.headers.get("content-type") ?? "application/json; charset=utf-8";
  return new Response(body, { status: res.status, headers: { "Content-Type": contentType } });
}