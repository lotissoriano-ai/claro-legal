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
  const pathLang = languageOf(input.pathLocale);
  const gateLang =
    input.initialLocale && input.initialLocale.trim().toLowerCase() === languageOf(input.initialLocale)
      ? languageOf(input.initialLocale)
      : null;
  const userLang =
    input.userLocale && input.userLocale.trim().toLowerCase() === languageOf(input.userLocale)
      ? languageOf(input.userLocale)
      : null;

  // Pre-login gate choice: keep URL locale until profile sync catches up (avoids /es → /en snap on login).
  if (gateLang && gateLang === pathLang && userLang && userLang !== pathLang) {
    return null;
  }

  const display = resolveDisplayLocale({
    pathLocale: input.pathLocale,
    userLocale: input.userLocale,
    matterLocale: input.matterLocale,
    initialLocale: input.initialLocale,
  });
  if (display === pathLang) {
    return null;
  }
  return display;
}

export function redirectPathForLocale(path: string, next: AppLanguage): string {
  return switchLocaleInPath(path || `/${next}`, next);
}