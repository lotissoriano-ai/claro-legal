/** Hosted PropelAuth pages (passwords stay in PropelAuth, not Claro). */

export function propelAuthBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_AUTH_URL?.trim();
  if (!base) {
    return "";
  }
  return base.replace(/\/$/, "");
}

export function hostedForgotPasswordUrl(): string {
  const base = propelAuthBaseUrl();
  return base ? `${base}/forgot_password` : "";
}

export function hostedLoginUrl(): string {
  const base = propelAuthBaseUrl();
  return base ? `${base}/login` : "";
}
