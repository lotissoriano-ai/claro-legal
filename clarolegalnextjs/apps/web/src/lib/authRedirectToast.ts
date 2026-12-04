import { type NextRequest, NextResponse } from "next/server";
import { requireAppOrigin } from "@/lib/requiredEnv";

/** Append a one-shot client toast query param when PropelAuth returns to the app origin. */
export function appendAuthToastToRedirect(
  request: NextRequest,
  response: NextResponse,
  toast: string,
): NextResponse {
  if (response.status < 300 || response.status >= 400) {
    return response;
  }
  const location = response.headers.get("location");
  if (!location) {
    return response;
  }
  let target: URL;
  try {
    target = new URL(location, request.url);
  } catch {
    return response;
  }
  const appOrigin = requireAppOrigin();
  if (target.origin !== new URL(appOrigin).origin) {
    return response;
  }
  target.searchParams.set("auth_toast", toast);
  const next = new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
  next.headers.set("location", target.toString());
  return next;
}