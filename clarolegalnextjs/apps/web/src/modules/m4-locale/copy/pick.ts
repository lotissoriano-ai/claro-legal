import type { AppLanguage } from "@/lib/locale";

/** One bilingual table — no duplicate pick logic across copy files. */
export function pickLang<T>(language: AppLanguage, en: T, es: T): T {
  return language === "es" ? es : en;
}