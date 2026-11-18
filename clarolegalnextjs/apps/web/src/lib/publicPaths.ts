/** App routes that must not require an existing PropelAuth session (locale-prefixed paths). */
const PUBLIC_SEGMENTS = [
  "/auth/launch",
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
