import { languageOf, switchLocaleInPath, type AppLanguage } from "@/lib/locale";
import { resolveDisplayLocale } from "@/lib/localeResolve";

type AlignInput = {
  path: string;
  pathLocale: string;
  userLocale?: string | null;
  matterLocale?: string | null;
  initialLocale?: string | null;
};

/** Whether authenticated routes should redirect to match precedence (skip questionnaire — page handles matter). */
export function localeRedirectTarget(input: AlignInput): AppLanguage | null {
  if (!input.path || input.path.includes("/questionnaire")) {
    return null;
  }
  const display = resolveDisplayLocale({
    pathLocale: input.pathLocale,
    userLocale: input.userLocale,
    matterLocale: input.matterLocale,
    initialLocale: input.initialLocale,
  });
  const pathLang = languageOf(input.pathLocale);
  if (display === pathLang) {
    return null;
  }
  return display;
}

export function redirectPathForLocale(path: string, next: AppLanguage): string {
  return switchLocaleInPath(path || `/${next}`, next);
}