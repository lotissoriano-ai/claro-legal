import { createHash } from "node:crypto";

import { requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");

export function identityFingerprint(email: string): string {
  const normalized = email.trim().toLowerCase();
  return createHash("sha256").update(normalized, "utf8").digest("hex");
}

export const anonymousFingerprint = createHash("sha256").update("anonymous", "utf8").digest("hex");

export type AuthAuditMethod =
  | "password_login"
  | "password_reset_request"
  | "launch_consume"
  | "logout"
  | "session_bind";

export type AuthAuditOutcome = "success" | "failure";

/** Fire-and-forget authentication audit row (no email or secrets on the wire). */
export function recordAuthEvent(input: {
  method: AuthAuditMethod;
  outcome: AuthAuditOutcome;
  identityFingerprint: string;
  outcomeCode?: string;
}): void {
  const secret = process.env.AUTH_AUDIT_INGEST_SECRET?.trim();
  if (!secret) {
    return;
  }
  const body = JSON.stringify({
    identity_fingerprint: input.identityFingerprint,
    method: input.method,
    outcome: input.outcome,
    outcome_code: input.outcomeCode,
  });
  void fetch(`${accessApiUrl}/api/v1/access/auth-events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-auth-audit-secret": secret,
      "x-request-id": crypto.randomUUID(),
    },
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
  }).catch(() => {
    /* audit must not block sign-in */
  });
}