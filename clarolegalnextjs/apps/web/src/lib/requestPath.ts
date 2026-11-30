import { headers } from "next/headers";
import { getCurrentPathAsync } from "@propelauth/nextjs/server/app-router";

/** Current app pathname (locale-prefixed when routed under `[locale]`). */
export async function requestPathname(): Promise<string> {
  const fromAuth = await getCurrentPathAsync();
  if (fromAuth) {
    return fromAuth;
  }
  const headerList = await headers();
  const raw = headerList.get("x-middleware-request-url");
  if (!raw) {
    return "";
  }
  try {
    return new URL(raw).pathname;
  } catch {
    return raw.startsWith("/") ? raw : "";
  }
}