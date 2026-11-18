/** Fail fast when a required URL or secret-backed env var is missing (no in-code defaults). */

export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/** Browser-routable app origin (never 0.0.0.0 — invalid in client navigations). */
export function requireAppOrigin(): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.APP_PUBLIC_URL?.trim() || "";
  if (!configured) {
    return requireAppOriginFrom("NEXT_PUBLIC_APP_URL");
  }
  return sanitizeAppOrigin(configured);
}

function requireAppOriginFrom(name: string): string {
  return sanitizeAppOrigin(requireEnv(name));
}

function sanitizeAppOrigin(raw: string): string {
  const url = new URL(raw);
  if (url.hostname === "0.0.0.0" || url.hostname === "[::]") {
    url.hostname = "localhost";
  }
  return url.origin;
}