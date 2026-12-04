/** One-shot auth toasts across full-page redirects (login / SSO). */

export const AUTH_FLASH_STORAGE_KEY = "claro_auth_flash";

const STORAGE_KEY = AUTH_FLASH_STORAGE_KEY;

export type AuthFlashKind = "signed_in" | "signed_in_sso";

export function setAuthFlash(kind: AuthFlashKind): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    sessionStorage.setItem(STORAGE_KEY, kind);
  } catch {
    /* private mode / blocked */
  }
}

export function consumeAuthFlash(): AuthFlashKind | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    sessionStorage.removeItem(STORAGE_KEY);
    if (raw === "signed_in" || raw === "signed_in_sso") {
      return raw;
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** Redirect after login; URL query survives React Strict Mode remount (sessionStorage alone does not). */
export function redirectWithAuthFlash(targetPath: string, flash: AuthFlashKind): void {
  if (typeof window === "undefined") {
    return;
  }
  setAuthFlash(flash);
  try {
    const url = new URL(targetPath, window.location.origin);
    url.searchParams.set("auth_toast", flash);
    window.location.replace(`${url.pathname}${url.search}${url.hash}`);
  } catch {
    window.location.replace(targetPath);
  }
}

export type AuthToastQueryKind = AuthFlashKind | "signed_out";