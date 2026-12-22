import { redirect, unstable_rethrow } from "next/navigation";
import { getAccessTokenAsync, getUserOrRedirect } from "@propelauth/nextjs/server/app-router";
import { signInRedirectUrl } from "@/lib/signIn";
import { requireEnv } from "@/lib/requiredEnv";
import type { AppLanguage } from "@/lib/locale";
import { portalCasesLoadError } from "@/modules/m4-locale";

export type ClientMatter = {
  id: string;
  client_name: string | null;
  client_email?: string | null;
  client_mobile?: string | null;
  jurisdiction_code: string;
  matter_type_code: string;
  status: string;
  preferred_locale: string | null;
  package_name: string;
  firm_name: string | null;
  progress_percent?: number | null;
};

export type MatterListResult =
  | { ok: true; matters: ClientMatter[] }
  | { ok: false; message: string };

const apiUrl = requireEnv("ACCESS_API_URL");

async function authorizedGet(path: string): Promise<Response> {
  await getUserOrRedirect({ returnToCurrentPath: true });
  const token = await getAccessTokenAsync();
  if (!token) {
    redirect(signInRedirectUrl("/"));
  }
  return fetch(`${apiUrl}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
}

export async function loadMatterList(scope: "me" | "firm", language: AppLanguage = "en"): Promise<MatterListResult> {
  const loadFailed = portalCasesLoadError(language, scope);
  const path = scope === "firm" ? "/api/v1/firm/matters" : "/api/v1/me/matters";
  try {
    const response = await authorizedGet(path);
    if (response.status === 401) {
      redirect(signInRedirectUrl("/"));
    }
    if (!response.ok) {
      return { ok: false, message: loadFailed };
    }
    const body = (await response.json()) as { matters: ClientMatter[] };
    return { ok: true, matters: body.matters };
  } catch (error) {
    unstable_rethrow(error);
    return { ok: false, message: loadFailed };
  }
}

function normalizeMatterId(matterId: string): string {
  return matterId.trim().toLowerCase();
}

export async function loadMatter(matterId: string): Promise<ClientMatter | null> {
  const id = normalizeMatterId(matterId);
  try {
    const response = await authorizedGet(`/api/v1/matters/${id}`);
    if (response.status === 401) {
      redirect(signInRedirectUrl("/"));
    }
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as ClientMatter;
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

async function resolveMatterFromList(
  matterId: string,
  scope: "me" | "firm",
  language: AppLanguage,
  direct: ClientMatter | null,
): Promise<ClientMatter | null> {
  const id = normalizeMatterId(matterId);
  if (direct && (scope !== "firm" || direct.firm_name)) {
    return direct;
  }
  const list = await loadMatterList(scope, language);
  if (!list.ok) {
    return scope === "firm" && direct?.firm_name ? direct : direct;
  }
  const fromList = list.matters.find((matter) => normalizeMatterId(matter.id) === id) ?? null;
  return fromList ?? (scope !== "firm" ? direct : direct?.firm_name ? direct : null);
}

/** Use when GET /matters/{id} fails but the case appeared on the portal list (same session). */
export async function resolveClientMatter(
  matterId: string,
  language: AppLanguage = "en",
): Promise<ClientMatter | null> {
  const direct = await loadMatter(normalizeMatterId(matterId));
  return resolveMatterFromList(matterId, "me", language, direct);
}

/** Firm portal: same fallback when detail lookup and list disagree (common on firm entitlements). */
export async function resolveFirmMatter(
  matterId: string,
  language: AppLanguage = "en",
): Promise<ClientMatter | null> {
  const direct = await loadMatter(normalizeMatterId(matterId));
  return resolveMatterFromList(matterId, "firm", language, direct);
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Plaintiff / party name for court papers — not the login email. */
export function nameOnCase(matter: ClientMatter): string {
  const raw = matter.client_name?.trim();
  if (!raw) return "Not set yet";
  if (looksLikeEmail(raw)) return "Not set yet";
  return raw;
}

/** Primary label when the stored name is only the account email. */
export function clientLabel(matter: ClientMatter): string {
  const raw = matter.client_name?.trim();
  if (raw && !looksLikeEmail(raw)) return raw;
  return "Client";
}

/** Short page title for a matter (type of case, not party name). */
export function matterPageTitle(matter: ClientMatter): string {
  return caseKind(matter);
}

export function caseKind(matter: ClientMatter): string {
  if (matter.matter_type_code === "uncontested_divorce") {
    return "Uncontested divorce";
  }
  return matter.matter_type_code;
}

export function placeName(code: string): string {
  if (code === "NY") {
    return "New York";
  }
  return code;
}

export function statusLabel(status: string): string {
  return status.replaceAll("_", " ");
}

export function questionnaireAction(status: string): string {
  if (status === "draft") return "Start the questionnaire";
  if (status === "in_progress") return "Continue the questionnaire";
  if (status === "review_ready") return "Review the questionnaire";
  return "Open the questionnaire";
}

export function openMatter(matters: ClientMatter[]): ClientMatter | null {
  return matters.find((matter) => matter.status !== "complete") ?? matters[0] ?? null;
}
