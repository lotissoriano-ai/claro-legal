import { languageOf, type AppLanguage } from "@/lib/locale";
import { requestPathname } from "@/lib/requestPath";

/** Display language for server-side fallback copy (from URL segment). */
export async function displayLanguageFromRequest(fallback: AppLanguage = "en"): Promise<AppLanguage> {
  const path = await requestPathname();
  const segment = path.split("/").filter(Boolean)[0];
  if (!segment) {
    return fallback;
  }
  const lang = languageOf(segment);
  return segment.trim().toLowerCase() === lang ? lang : fallback;
}