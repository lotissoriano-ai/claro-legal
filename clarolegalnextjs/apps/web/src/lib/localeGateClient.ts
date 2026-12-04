import type { AppLanguage } from "@/lib/locale";

export async function persistGateLocale(locale: AppLanguage): Promise<void> {
  const res = await fetch("/api/locale/gate", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ locale }),
    credentials: "same-origin",
  });
  if (!res.ok) {
    throw new Error("gate_locale_failed");
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** After login, push pre-auth locale into app_users.locale (retries until session cookie is ready). */
export async function syncGateLocaleToProfile(locale?: AppLanguage): Promise<void> {
  const body = locale ? JSON.stringify({ locale }) : undefined;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      const res = await fetch("/api/locale/sync-from-gate", {
        method: "POST",
        credentials: "include",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body,
      });
      if (res.ok) {
        return;
      }
      if (res.status === 401 && attempt < 9) {
        await sleep(120 + attempt * 80);
        continue;
      }
      return;
    } catch {
      if (attempt < 9) {
        await sleep(120 + attempt * 80);
      }
    }
  }
}