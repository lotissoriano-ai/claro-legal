/** HttpOnly reset challenge cookie — must work on http://localhost (not Secure-only). */

export function passwordResetCookieOptions(maxAgeSeconds = 15 * 60) {
  const app = (process.env.APP_PUBLIC_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "").trim();
  const secure = app.startsWith("https://");
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}