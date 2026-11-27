import { requireEnv } from "@/lib/requiredEnv";
import type { AppLanguage } from "@/lib/locale";

const accessApiUrl = requireEnv("ACCESS_API_URL");

export async function persistUserLocale(locale: AppLanguage, token: string): Promise<void> {
  await fetch(`${accessApiUrl}/api/v1/me/locale`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ locale }),
    cache: "no-store",
  });
}

export async function persistMatterLocale(matterId: string, locale: AppLanguage, token: string): Promise<void> {
  await fetch(`${accessApiUrl}/api/v1/matters/${matterId}/locale`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ locale }),
    cache: "no-store",
  });
}