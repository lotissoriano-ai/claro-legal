import { requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");

export type LaunchConsumeResult =
  | {
      ok: true;
      grantee_email: string;
      entitlement_id: string;
      woo_order_id: number | null;
      sign_in_url: string;
      propelauth_login_url: string;
      forgot_password_url: string;
      password_reset_email_sent: boolean;
    }
  | { ok: false; code: string; message: string; status: number };

export async function consumeLaunchToken(token: string): Promise<LaunchConsumeResult> {
  const trimmed = token.trim();
  if (trimmed.length < 20) {
    return {
      ok: false,
      code: "TOKEN_INVALID",
      message: "This link is missing or invalid.",
      status: 400,
    };
  }
  try {
    const response = await fetch(`${accessApiUrl}/api/v1/access/launch/consume`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: trimmed }),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = payload?.error ?? {};
      return {
        ok: false,
        code: typeof err.code === "string" ? err.code : "LAUNCH_FAILED",
        message: typeof err.message === "string" ? err.message : "This link could not be used.",
        status: response.status,
      };
    }
    return {
      ok: true,
      grantee_email: String(payload.grantee_email ?? ""),
      entitlement_id: String(payload.entitlement_id ?? ""),
      woo_order_id:
        typeof payload.woo_order_id === "number" ? payload.woo_order_id : payload.woo_order_id ?? null,
      sign_in_url: String(payload.sign_in_url ?? ""),
      propelauth_login_url: String(payload.propelauth_login_url ?? ""),
      forgot_password_url: String(payload.forgot_password_url ?? ""),
      password_reset_email_sent: Boolean(payload.password_reset_email_sent),
    };
  } catch {
    return {
      ok: false,
      code: "DEPENDENCY_UNAVAILABLE",
      message: "Sign-in setup is temporarily unavailable. Try again in a few minutes.",
      status: 503,
    };
  }
}
