import { requireAppOrigin, requireEnv } from "@/lib/requiredEnv";

export type ForgotPasswordResult = {
  ok: boolean;
  status: number;
  payload: Record<string, unknown>;
};

function normalizeForgotLocale(locale: string | undefined): "en" | "es" {
  return locale?.trim().toLowerCase().startsWith("es") ? "es" : "en";
}

/** Triggers PropelAuth reset email (link to hosted update_forgotten_password). */
export async function propelAuthForgotPassword(
  email: string,
  locale?: string,
): Promise<ForgotPasswordResult> {
  const authHost = requireEnv("NEXT_PUBLIC_AUTH_URL").replace(/\/$/, "");
  const appOrigin = requireAppOrigin();
  const lang = normalizeForgotLocale(locale);
  const response = await fetch(`${authHost}/api/fe/v3/forgot_password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": "-.-",
      Origin: appOrigin,
      Referer: `${appOrigin}/${lang}/forgot-password`,
    },
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
    cache: "no-store",
  });

  const text = await response.text();
  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(text) as Record<string, unknown>;
  } catch {
    payload = {};
  }

  return { ok: response.ok, status: response.status, payload };
}