import { languageOf, type AppLanguage } from "@/lib/locale";

type Inputs = {
  pathLocale?: string | null;
  userLocale?: string | null;
  matterLocale?: string | null;
  initialLocale?: string | null;
};

export function resolveDisplayLocale(input: Inputs): AppLanguage {
  for (const candidate of [input.matterLocale, input.userLocale, input.initialLocale, input.pathLocale, "en"]) {
    if (!candidate) continue;
    const lang = languageOf(candidate);
    if (candidate.trim().toLowerCase() === lang) {
      return lang;
    }
  }
  return "en";
}