import { defaultDashboardPath } from "@/lib/signIn";

const WP_MY_ACCOUNT = "https://fancy-runaway-koala.wpcomstaging.com/my-account/";

export function wooMyAccountUrl(): string {
  return process.env.CLARO_WOO_MY_ACCOUNT_URL?.trim() || WP_MY_ACCOUNT;
}

export function ssoCheckPublicPath(locale = "en"): string {
  return `/${locale}/auth/sso-check`;
}

/** PropelAuth SDK login (shared IdP session with Woo claro-legal-sso). */
export function propelAuthSsoLoginUrl(returnToPath?: string, loginHint?: string): string {
  const params = new URLSearchParams({ sso: "1" });
  const dest = returnToPath?.trim() || ssoCheckPublicPath();
  params.set("return_to_path", dest.startsWith("/") ? dest : defaultDashboardPath("en"));
  if (loginHint?.trim()) {
    params.set("login_hint", loginHint.trim());
  }
  return `/api/auth/login?${params.toString()}`;
}

export function ssoCheckEnabled(): boolean {
  const flag = process.env.CLARO_SSO_CHECK?.trim().toLowerCase();
  if (flag === "0" || flag === "false") {
    return false;
  }
  if (flag === "1" || flag === "true") {
    return true;
  }
  return process.env.NODE_ENV !== "production";
}

/** Force every login through PropelAuth hosted UI (disables default in-site form). */
export function useHostedSsoLogin(): boolean {
  const flag = process.env.CLARO_SSO_LOGIN?.trim().toLowerCase();
  return flag === "hosted" || flag === "1" || flag === "true";
}

/** On protected routes, hit PropelAuth authorize first (reuses IdP session from shop when present). */
export function trySsoOnAuthGate(): boolean {
  const flag = process.env.CLARO_SSO_TRY_ON_AUTH_GATE?.trim().toLowerCase();
  return flag === "1" || flag === "true";
}

export function shouldUsePropelAuthAuthorize(forceLocal: boolean, explicitSso: boolean): boolean {
  if (forceLocal) {
    return false;
  }
  return explicitSso || trySsoOnAuthGate() || useHostedSsoLogin();
}

/** After Claro login, open Woo My Account once so claro-legal-sso can bind the shop session. */
export function syncShopAfterLogin(): boolean {
  const flag = process.env.CLARO_SYNC_SHOP_AFTER_LOGIN?.trim().toLowerCase();
  return flag === "1" || flag === "true";
}

/** PropelAuth authorize only when linked from the shop (avoid hosted login for normal app entry). */
export function shouldTryPropelAuthSso(fromShop: boolean, trySso: boolean): boolean {
  if (useHostedSsoLogin()) {
    return true;
  }
  return fromShop || trySso;
}

/** On sign-in, try IdP bind + silent SSO when user may already be logged into PropelAuth (any frontend). */
export function passiveIdpRestoreOnSignIn(): boolean {
  const flag = process.env.CLARO_SSO_PASSIVE_ON_SIGN_IN?.trim().toLowerCase();
  if (flag === "0" || flag === "false") {
    return false;
  }
  return true;
}

export function shouldAttemptIdpSessionRestore(signedOut: boolean, useLocalForm: boolean): boolean {
  if (signedOut || useLocalForm) {
    return false;
  }
  return passiveIdpRestoreOnSignIn() || useHostedSsoLogin();
}

/** Explicit URL request to run authorize (not on plain sign-in when logged out). */
export function shouldFallbackToSilentSso(
  signedOut: boolean,
  useLocalForm: boolean,
  trySso: boolean,
): boolean {
  if (signedOut || useLocalForm) {
    return false;
  }
  return useHostedSsoLogin() || trySso;
}

/** Server redirect straight to authorize (hosted-only mode). */
export function shouldServerRedirectToHostedSso(signedOut: boolean, useLocalForm: boolean): boolean {
  return !signedOut && !useLocalForm && useHostedSsoLogin();
}

export function postLoginLandingPath(locale: string, returnToPath: string): string {
  if (!syncShopAfterLogin()) {
    return returnToPath;
  }
  const params = new URLSearchParams({ return_to_path: returnToPath });
  return `/${locale}/auth/shop-sync?${params.toString()}`;
}

export function wooShopSyncUrl(returnToPath: string): string {
  const shop = new URL(wooMyAccountUrl());
  const app = (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_PUBLIC_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  const safeReturn = returnToPath.startsWith("/") ? returnToPath : "/en/dashboard";
  shop.searchParams.set("claro_app_return", `${app}${safeReturn}`);
  shop.searchParams.set("claro_sync", "1");
  return shop.toString();
}