export type AppLanguage = "en" | "es";

/** Map a route locale (or UI locale string) to an app content language. */
export function languageOf(locale?: string | null): AppLanguage {
  const token = (locale ?? "").trim().toLowerCase();
  return token.startsWith("es") ? "es" : "en";
}