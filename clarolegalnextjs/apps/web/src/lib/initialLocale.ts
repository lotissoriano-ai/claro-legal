import { cookies } from "next/headers";
import { languageOf, type AppLanguage } from "@/lib/locale";

export const INITIAL_LOCALE_COOKIE = "claro_initial_locale";

/** Commerce / launch handoff locale (precedence step 3). */
export async function readInitialLocale(): Promise<AppLanguage | null> {
  const jar = await cookies();
  const fromCookie = jar.get(INITIAL_LOCALE_COOKIE)?.value;
  const normalized = fromCookie ? languageOf(fromCookie) : null;
  if (fromCookie && fromCookie.trim().toLowerCase() === normalized) {
    return normalized;
  }
  const fromEnv = (process.env.COMMERCE_LAUNCH_LOCALE || process.env.NEXT_PUBLIC_COMMERCE_LAUNCH_LOCALE || "").trim();
  if (!fromEnv) {
    return null;
  }
  const lang = languageOf(fromEnv);
  return fromEnv.toLowerCase() === lang ? lang : null;
}