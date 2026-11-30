export type AppLanguage = "en" | "es";

export const SUPPORTED_LOCALES: AppLanguage[] = ["en", "es"];

export function languageOf(locale: string | undefined): AppLanguage {
  return locale === "es" ? "es" : "en";
}

export function switchLocaleInPath(pathname: string, next: AppLanguage): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) {
    return `/${next}`;
  }
  if (SUPPORTED_LOCALES.includes(parts[0] as AppLanguage)) {
    parts[0] = next;
    return `/${parts.join("/")}`;
  }
  return `/${next}/${parts.join("/")}`;
}