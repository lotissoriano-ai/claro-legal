import { headers } from "next/headers";
import { languageOf, type AppLanguage } from "@/lib/locale";

function localeFromPathname(pathname: string): AppLanguage | null {
  const segment = pathname.split("/").filter(Boolean)[0];
  if (!segment) return null;
  return languageOf(segment);
}

/** Best-effort UI language for server-side error copy (no route params in loadAdmin). */
export async function displayLanguageFromRequest(): Promise<AppLanguage> {
  const headerList = await headers();
  const candidates = [
    headerList.get("x-pathname"),
    headerList.get("x-middleware-request-url"),
    headerList.get("x-invoke-path"),
    headerList.get("referer"),
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const pathname = raw.startsWith("http") ? new URL(raw).pathname : raw;
      const language = localeFromPathname(pathname);
      if (language) return language;
    } catch {
      continue;
    }
  }
  return "en";
}