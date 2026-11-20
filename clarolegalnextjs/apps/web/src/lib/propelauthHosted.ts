/** Hosted PropelAuth pages (passwords stay in PropelAuth, not Claro). */

export function propelAuthBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_AUTH_URL?.trim();
  if (!base) {
    return "";
  }
  return base.replace(/\/$/, "");
}

/** Claro page that triggers PropelAuth reset email (link flow, not custom OTP). */
export function hostedForgotPasswordUrl(locale = "en"): string {
  const app = process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.APP_PUBLIC_URL?.trim();
  const path = `/${locale}/forgot-password`;
  if (app) {
    return `${app.replace(/\/$/, "")}${path}`;
  }
  return path;
}

export function hostedLoginUrl(): string {
  const base = propelAuthBaseUrl();
  return base ? `${base}/login` : "";
}
