const REFRESH_COOKIE_NAMES = ["refresh_token", "__pa_rt", "RefreshToken"] as const;

export function readSetCookies(headers: Headers): string[] {
  const getSetCookie = (headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
  const fromArray = typeof getSetCookie === "function" ? getSetCookie.call(headers) : [];
  if (fromArray.length > 0) {
    return fromArray;
  }
  const legacy = headers.get("set-cookie");
  return legacy ? [legacy] : [];
}

export function extractRefreshTokenFromSetCookies(headers: Headers): string | undefined {
  for (const raw of readSetCookies(headers)) {
    for (const name of REFRESH_COOKIE_NAMES) {
      const match = raw.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`, "i"));
      if (match?.[1]) {
        return decodeURIComponent(match[1].trim());
      }
    }
  }
  return undefined;
}

export function extractAccessTokenFromPayload(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") {
    return undefined;
  }
  const record = payload as Record<string, unknown>;
  if (typeof record.access_token === "string" && record.access_token.trim()) {
    return record.access_token.trim();
  }
  const nested = record.token;
  if (nested && typeof nested === "object") {
    const token = nested as Record<string, unknown>;
    if (typeof token.access_token === "string" && token.access_token.trim()) {
      return token.access_token.trim();
    }
  }
  return undefined;
}

export function extractRefreshTokenFromPayload(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") {
    return undefined;
  }
  const record = payload as Record<string, unknown>;
  if (typeof record.refresh_token === "string" && record.refresh_token.trim()) {
    return record.refresh_token.trim();
  }
  const nested = record.token;
  if (nested && typeof nested === "object") {
    const token = nested as Record<string, unknown>;
    if (typeof token.refresh_token === "string" && token.refresh_token.trim()) {
      return token.refresh_token.trim();
    }
  }
  return undefined;
}

/** Re-send upstream Set-Cookie values as a single Cookie header for SSR authorize. */
export function cookieHeaderFromSetCookies(headers: Headers): string | undefined {
  const parts = readSetCookies(headers)
    .map((raw) => raw.split(";")[0]?.trim())
    .filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join("; ") : undefined;
}

export function readRefreshFromRequestCookies(
  get: (name: string) => { value: string } | undefined,
): string | undefined {
  for (const name of REFRESH_COOKIE_NAMES) {
    const value = get(name)?.value?.trim();
    if (value) {
      return value;
    }
  }
  return undefined;
}