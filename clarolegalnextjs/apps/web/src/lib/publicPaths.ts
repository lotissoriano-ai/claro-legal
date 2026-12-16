/** App routes that must not require an existing PropelAuth session (locale-prefixed paths). */
const PUBLIC_SEGMENTS = [
  "/auth/launch",
  "/auth/sso-check",
  "/auth/shop-sync",
  "/callback",
  "/access",
  "/support",
  "/sign-in",
  "/forgot-password",
] as const;

export function isPublicAppPath(path: string | null | undefined): boolean {
  if (!path) {
    return false;
  }
  return PUBLIC_SEGMENTS.some((segment) => path.includes(segment));
}

/** Auth API routes that establish a session (must not run refresh middleware with stale cookies). */
const UNAUTHENTICATED_AUTH_API = [
  "/api/auth/password-login",
  "/api/auth/forgot-password",
  "/api/auth/bind-session",
  "/api/auth/userinfo",
] as const;

export function shouldBypassAuthMiddleware(pathname: string): boolean {
  if (isPublicAppPath(pathname)) {
    return true;
  }
  if (pathname === "/api/support/callback") {
    return true;
  }
  if (UNAUTHENTICATED_AUTH_API.some((segment) => pathname === segment)) {
    return true;
  }
  if (pathname.startsWith("/api/auth/fe/")) {
    return true;
  }
  return false;
}
