/** Claro-hosted sign-in (PropelAuth credentials; session still via /api/auth/*). */

const DEFAULT_LOCALE = "en";

export function localeFromPath(path: string): string {
  return path.match(/^\/(en|es)(\/|$)/)?.[1] ?? DEFAULT_LOCALE;
}

/** Default landing after auth for a portal route (client / firm / admin). */
export function defaultDashboardPath(locale = DEFAULT_LOCALE, pathname?: string): string {
  const path = pathname ?? "";
  if (path.includes("/admin")) {
    return `/${locale}/admin/dashboard`;
  }
  if (path.includes("/firm")) {
    return `/${locale}/firm/dashboard`;
  }
  return `/${locale}/dashboard`;
}

function normalizeReturnTo(returnToPath: string, locale = DEFAULT_LOCALE): string {
  if (!returnToPath || returnToPath === "/") {
    return defaultDashboardPath(locale);
  }
  return returnToPath.startsWith("/") && !returnToPath.startsWith("//")
    ? returnToPath
    : defaultDashboardPath(locale);
}

export function forgotPasswordPath(locale = DEFAULT_LOCALE): string {
  return `/${locale}/forgot-password`;
}

export function signInPath(
  locale = DEFAULT_LOCALE,
  returnToPath = "/",
  loginHint?: string | null,
): string {
  const params = new URLSearchParams();
  const safeReturn = normalizeReturnTo(returnToPath, locale);
  params.set("return_to_path", safeReturn);
  if (loginHint?.trim()) {
    params.set("login_hint", loginHint.trim());
  }
  return `/${locale}/sign-in?${params.toString()}`;
}

/** Relative URL for server `redirect()` when session is missing. */
export function signInRedirectUrl(returnToPath = "/"): string {
  const locale = localeFromPath(returnToPath);
  return signInPath(locale, returnToPath);
}

/** After explicit sign-out from a workspace shell — return to sign-in, then same portal dashboard. */
export function signOutLandingPath(pathname: string): string {
  const locale = localeFromPath(pathname);
  return signInPath(locale, defaultDashboardPath(locale, pathname));
}