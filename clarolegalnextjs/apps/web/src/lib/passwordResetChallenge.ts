import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "claro_pwreset";
const TTL_MS = 15 * 60 * 1000;

export { COOKIE_NAME as PASSWORD_RESET_COOKIE };

function hmacSecret(): string {
  const dedicated = process.env.PASSWORD_RESET_HMAC_SECRET?.trim();
  if (dedicated) {
    return dedicated;
  }
  const admin = process.env.PROPELAUTH_ADMIN_API_KEY?.trim();
  if (admin) {
    return admin;
  }
  throw new Error("Missing PASSWORD_RESET_HMAC_SECRET or PROPELAUTH_ADMIN_API_KEY");
}

function b64url(buf: Buffer): string {
  return buf.toString("base64url");
}

function fromB64url(text: string): Buffer {
  return Buffer.from(text, "base64url");
}

export function generateResetCode(): string {
  return String(randomInt(100_000, 1_000_000));
}

export function hashCode(code: string): string {
  return createHmac("sha256", hmacSecret()).update(code.trim()).digest("hex");
}

export function codesMatch(expectedHash: string, code: string): boolean {
  const got = hashCode(code);
  try {
    return timingSafeEqual(Buffer.from(expectedHash, "hex"), Buffer.from(got, "hex"));
  } catch {
    return false;
  }
}

export type ResetChallengePayload = {
  email: string;
  codeHash: string;
  exp: number;
};

export function sealChallenge(email: string, code: string): string {
  const payload: ResetChallengePayload = {
    email: email.trim().toLowerCase(),
    codeHash: hashCode(code),
    exp: Date.now() + TTL_MS,
  };
  const body = b64url(Buffer.from(JSON.stringify(payload), "utf8"));
  const sig = createHmac("sha256", hmacSecret()).update(body).digest();
  return `${body}.${b64url(sig)}`;
}

export function openChallenge(token: string | undefined): ResetChallengePayload | null {
  if (!token) {
    return null;
  }
  const [body, sig] = token.split(".");
  if (!body || !sig) {
    return null;
  }
  const expected = createHmac("sha256", hmacSecret()).update(body).digest();
  let actual: Buffer;
  try {
    actual = fromB64url(sig);
  } catch {
    return null;
  }
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }
  try {
    const payload = JSON.parse(fromB64url(body).toString("utf8")) as ResetChallengePayload;
    if (!payload.email || !payload.codeHash || typeof payload.exp !== "number") {
      return null;
    }
    if (Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}