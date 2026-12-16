import { redirect, unstable_rethrow } from "next/navigation";
import { getAccessTokenAsync, getUserOrRedirect } from "@propelauth/nextjs/server/app-router";
import { signInRedirectUrl } from "@/lib/signIn";
import { adminNav } from "@/components/admin/adminNav";
import { adminPortalCopy } from "@/modules/m4-locale";
import { languageOf, type AppLanguage } from "@/lib/locale";
import { requireEnv } from "@/lib/requiredEnv";
import { displayLanguageFromRequest } from "@/lib/requestLocale";
import type {
  AdminAuditEvent,
  AdminEntitlement,
  AdminFirm,
  AdminFirmDetail,
  AdminFirmUserClients,
  AdminAnalyticsEngagement,
  AdminAnalyticsMatterList,
  AdminAnalyticsSummary,
  AdminGrant,
  AdminMatter,
  AdminMatterListPage,
  AdminMe,
  AdminNotificationSettings,
  AdminQuestionnaire,
  AdminSummary,
  AdminUser,
  AdminUserDetail,
  AdminWebhookDeliveryDetail,
  AdminWebhookDeliveryPage,
  AdminSupportRequestPage,
  MatterQuestionnaireBinding,
  Page,
  QuestionnaireDraft,
  QuestionnaireVersionDetail,
  RolePermissionCatalog,
} from "@/lib/adminTypes";

export type * from "@/lib/adminTypes";
export { accessLabel, isSuperAdminPortalUser } from "@/lib/adminPortalAccess";

type AdminResult<T> = { ok: true; data: T } | { ok: false; message: string };

const apiUrl = requireEnv("ACCESS_API_URL");
const caseApiUrl = requireEnv("CASE_API_URL");

async function adminGet(base: string, path: string): Promise<Response> {
  await getUserOrRedirect({ returnToCurrentPath: true });
  const token = await getAccessTokenAsync();
  if (!token) {
    redirect(signInRedirectUrl("/"));
  }
  return fetch(`${base}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
}

type LoadAdminOptions = {
  /** When false, 403 returns ok:false (optional enrichments). Default redirects to home. */
  redirectOnForbidden?: boolean;
};

async function loadAdmin<T>(
  path: string,
  base: string = apiUrl,
  options?: LoadAdminOptions,
): Promise<AdminResult<T>> {
  try {
    const response = await adminGet(base, path);
    if (response.status === 401) {
      redirect(signInRedirectUrl("/"));
    }
    if (response.status === 403) {
      if (options?.redirectOnForbidden === false) {
        const language = await displayLanguageFromRequest();
        return { ok: false, message: adminPortalCopy(language).common.platformLoadFailed };
      }
      redirect("/");
    }
    if (!response.ok) {
      const language = await displayLanguageFromRequest();
      return { ok: false, message: adminPortalCopy(language).common.platformLoadFailed };
    }
    return { ok: true, data: (await response.json()) as T };
  } catch (error) {
    unstable_rethrow(error);
    const language = await displayLanguageFromRequest();
    return { ok: false, message: adminPortalCopy(language).common.platformLoadFailed };
  }
}

export function loadAdminSummary(dateFrom = "", dateTo = "") {
  const params = new URLSearchParams();
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  const qs = params.toString();
  return loadAdmin<AdminSummary>(`/api/v1/admin/summary${qs ? `?${qs}` : ""}`);
}

export function loadAdminAnalyticsSummary() {
  return loadAdmin<AdminAnalyticsSummary>("/api/v1/admin/analytics");
}

export type AdminAnalyticsMatterQuery = {
  offset?: number;
  q?: string;
  status?: string;
  engagement?: string;
  locale?: string;
  owner?: string;
  createdDays?: number;
  dateFrom?: string;
  dateTo?: string;
};

export function normalizeAnalyticsEngagement(
  engagement: Partial<AdminAnalyticsEngagement> | undefined,
): AdminAnalyticsEngagement {
  const not_started = engagement?.not_started ?? 0;
  const open = engagement?.open ?? 0;
  const complete = engagement?.complete ?? 0;
  const other = engagement?.other ?? 0;
  const total = engagement?.total ?? not_started + open + complete + other;
  const started = engagement?.started ?? Math.max(0, total - not_started);
  return { total, not_started, started, open, complete, other };
}

export function loadAdminAnalyticsMatters({
  offset = 0,
  q = "",
  status = "",
  engagement = "",
  locale = "",
  owner = "",
  createdDays = 30,
  dateFrom = "",
  dateTo = "",
}: AdminAnalyticsMatterQuery = {}) {
  const params = new URLSearchParams({ limit: "5", offset: String(offset), created_days: String(createdDays) });
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (engagement) params.set("engagement", engagement);
  if (locale) params.set("locale", locale);
  if (owner) params.set("owner", owner);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  return loadAdmin<AdminAnalyticsMatterList>(`/api/v1/admin/analytics/matters?${params.toString()}`);
}

/** Primary filtered list; falls back to legacy recent-matters when API is not upgraded yet. */
export async function loadAdminAnalyticsList(
  query: AdminAnalyticsMatterQuery,
  summaryEngagement?: AdminAnalyticsEngagement,
) {
  const primary = await loadAdminAnalyticsMatters(query);
  if (primary.ok) {
    return { ...primary, data: { ...primary.data, engagement: normalizeAnalyticsEngagement(primary.data.engagement) } };
  }

  const hasAdvancedFilters = Boolean(
    query.q?.trim() || query.status || query.engagement || query.locale || query.owner,
  );
  const days = query.createdDays ?? 30;
  const legacyDays = days > 0 ? days : 365;
  if (!hasAdvancedFilters) {
    const legacy = await loadAdminAnalyticsRecentMatters(legacyDays, query.offset ?? 0);
    if (legacy.ok) {
      return {
        ok: true as const,
        data: {
          matters: legacy.data.matters,
          total: legacy.data.total,
          limit: 5,
          offset: query.offset ?? 0,
          sort: "created_at_desc",
          filter_date_field: "created_at",
          filters_applied: {
            q: null,
            status: null,
            engagement: null,
            locale: null,
            owner: null,
            created_days: days,
          },
          engagement: normalizeAnalyticsEngagement(summaryEngagement),
        },
      };
    }
  }

  return primary;
}

export function loadAdminAnalyticsRecentMatters(days: number, offset = 0) {
  const params = new URLSearchParams({
    days: String(days),
    limit: "5",
    offset: String(offset),
  });
  return loadAdmin<{ matters: AdminMatter[]; total: number; limit: number; offset: number; days: number }>(
    `/api/v1/admin/analytics/recent-matters?${params.toString()}`,
  );
}

export function adminCanViewAnalytics(me: AdminMe | null | undefined): boolean {
  return Boolean(me?.permissions.includes("analytics.view"));
}

export function adminCanViewWebhooks(me: AdminMe | null | undefined): boolean {
  return Boolean(me?.permissions.includes("webhooks.view"));
}

export function adminCanViewSupportRequests(me: AdminMe | null | undefined): boolean {
  return Boolean(me?.permissions.includes("support.requests_view"));
}

export function adminCanManageNotificationSettings(me: AdminMe | null | undefined): boolean {
  return Boolean(me?.permissions.includes("notifications.settings_manage"));
}

export function loadAdminNotificationSettings() {
  return loadAdmin<AdminNotificationSettings>("/api/v1/admin/notifications/settings");
}

export function loadAdminSupportRequests(offset: number, q: string, status: string) {
  const params = new URLSearchParams({ offset: String(offset), limit: "50" });
  if (q) params.set("q", q);
  if (status === "open" || status === "closed") params.set("status", status);
  return loadAdmin<AdminSupportRequestPage>(`/api/v1/admin/support/requests?${params.toString()}`);
}

function legacyAuditPermission(permissions: readonly string[]): boolean {
  return permissions.includes("audit.view");
}

export function adminCanViewAccessAudit(me: AdminMe | null | undefined): boolean {
  if (adminIsSuperAdmin(me)) {
    return true;
  }
  const permissions = me?.permissions ?? [];
  return permissions.includes("audit.view_access") || legacyAuditPermission(permissions);
}

export function adminCanViewCaseAudit(me: AdminMe | null | undefined): boolean {
  if (adminIsSuperAdmin(me)) {
    return true;
  }
  const permissions = me?.permissions ?? [];
  return permissions.includes("audit.view_cases") || legacyAuditPermission(permissions);
}

export function loadAdminMe() {
  return loadAdmin<AdminMe>("/api/v1/admin/me");
}

export function adminConsoleRole(me: AdminMe | null | undefined, locale?: string): string {
  const lang: AppLanguage = languageOf(locale);
  const labels = adminPortalCopy(lang).role;
  const isSuper =
    me?.console === "SuperAdmin" || Boolean(me?.roles?.includes("platform_admin"));
  return isSuper ? labels.superAdmin : labels.adminStaff;
}

export async function adminNavigation(locale: string) {
  const me = await loadAdminMe();
  return adminNav(locale, me.ok ? me.data.permissions : []);
}

export function loadAdminFirmUserClients(userId: string) {
  return loadAdmin<AdminFirmUserClients>(`/api/v1/admin/users/${encodeURIComponent(userId)}/firm-clients`);
}

export function adminIsSuperAdmin(me: AdminMe | null | undefined): boolean {
  return me?.console === "SuperAdmin" || Boolean(me?.roles?.includes("platform_admin"));
}

export function adminCanViewAnyAudit(me: AdminMe | null | undefined): boolean {
  return adminCanViewAccessAudit(me) || adminCanViewCaseAudit(me);
}

const LIST_SIZE = 10;

function listPath(base: string, offset: number, q = "", extra?: Record<string, string>) {
  const params = new URLSearchParams({ limit: String(LIST_SIZE), offset: String(offset) });
  if (q) params.set("q", q);
  for (const [key, value] of Object.entries(extra ?? {})) {
    if (value) params.set(key, value);
  }
  return `${base}?${params.toString()}`;
}

export function loadAdminUsers(
  offset = 0,
  q = "",
  status = "",
  portal = "",
  firmId = "",
  dateFrom = "",
  dateTo = "",
) {
  return loadAdmin<Page<{ users: AdminUser[] }>>(
    listPath("/api/v1/admin/users", offset, q, {
      status,
      portal,
      firm_id: firmId,
      date_from: dateFrom,
      date_to: dateTo,
    }),
  );
}

/** Active staff-console accounts (no client / law-firm portal) for role grants. */
export function loadStaffGrantCandidates(q = "") {
  const params = new URLSearchParams({ limit: "100", offset: "0", status: "active", portal: "staff" });
  if (q) params.set("q", q);
  return loadAdmin<Page<{ users: AdminUser[] }>>(`/api/v1/admin/users?${params.toString()}`);
}

export type AdminMatterListQuery = AdminAnalyticsMatterQuery & { full?: boolean };

export function loadAdminMatters({
  offset = 0,
  q = "",
  status = "",
  engagement = "",
  locale = "",
  owner = "",
  createdDays = 30,
  dateFrom = "",
  dateTo = "",
  full = false,
}: AdminMatterListQuery = {}) {
  const params = new URLSearchParams({
    limit: String(LIST_SIZE),
    offset: String(offset),
    created_days: String(createdDays),
  });
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (engagement) params.set("engagement", engagement);
  if (locale) params.set("locale", locale);
  if (owner) params.set("owner", owner);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  if (full) params.set("full", "1");
  return loadAdmin<AdminMatterListPage>(`/api/v1/admin/matters?${params.toString()}`);
}

const MATTER_SCAN_CAP = 5000;
const BINDING_CHUNK = 100;

/** Filter cases by questionnaire activation (bindings live in Case API). */
export async function loadAdminMattersByQuestionnaireTab(
  offset: number,
  filters: AdminMatterListQuery,
  tab: "activated" | "pending",
) {
  const matters: AdminMatter[] = [];
  let scanOffset = 0;
  let platformTotal = 0;
  let dataRefreshedAt: string | null | undefined;
  let progressAvailable: boolean | null | undefined;
  let filterDateField: string | undefined;
  for (;;) {
    const batch = await loadAdminMatters({ ...filters, offset: scanOffset });
    if (!batch.ok) {
      return { ok: false as const, message: batch.message, bindings: new Map<string, MatterQuestionnaireBinding>() };
    }
    platformTotal = batch.data.total;
    matters.push(...batch.data.matters);
    dataRefreshedAt = batch.data.data_refreshed_at;
    progressAvailable = batch.data.progress_available;
    filterDateField = batch.data.filter_date_field;
    scanOffset += batch.data.limit;
    if (batch.data.matters.length === 0 || matters.length >= platformTotal || matters.length >= MATTER_SCAN_CAP) {
      break;
    }
  }
  const bindings = new Map<string, MatterQuestionnaireBinding>();
  for (let i = 0; i < matters.length; i += BINDING_CHUNK) {
    const chunk = matters.slice(i, i + BINDING_CHUNK).map((matter) => matter.id);
    const part = await loadMatterQuestionnaireBindings(chunk);
    if (!part.ok) {
      return {
        ok: false as const,
        message: "Questionnaire activation status could not be loaded.",
        bindings,
      };
    }
    for (const [id, binding] of part.map) {
      bindings.set(id, binding);
    }
  }
  const filtered = matters.filter((matter) => (tab === "activated" ? bindings.has(matter.id) : !bindings.has(matter.id)));
  return {
    ok: true as const,
    data: {
      matters: filtered.slice(offset, offset + LIST_SIZE),
      total: filtered.length,
      offset,
      limit: LIST_SIZE,
      data_refreshed_at: dataRefreshedAt,
      progress_available: progressAvailable,
      filter_date_field: filterDateField,
    } satisfies AdminMatterListPage,
    bindings,
  };
}

export function loadAdminUser(userId: string) {
  return loadAdmin<AdminUserDetail>(`/api/v1/admin/users/${encodeURIComponent(userId)}`);
}

export function loadAdminFirms(offset = 0, q = "", status = "", limit = LIST_SIZE) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  return loadAdmin<Page<{ firms: AdminFirm[] }>>(`/api/v1/admin/firms?${params.toString()}`);
}

export function loadAdminFirm(firmId: string) {
  return loadAdmin<AdminFirmDetail>(`/api/v1/admin/firms/${encodeURIComponent(firmId)}`);
}

export function loadAdminEntitlements(
  offset = 0,
  q = "",
  status = "",
  audience = "",
  dateFrom = "",
  dateTo = "",
) {
  return loadAdmin<Page<{ entitlements: AdminEntitlement[]; note: string; precedence: string }>>(
    listPath("/api/v1/admin/entitlements", offset, q, {
      status,
      audience,
      date_from: dateFrom,
      date_to: dateTo,
    }),
  );
}

export function loadAdminCommerceWebhooks(
  offset = 0,
  q = "",
  status = "",
  topic = "",
  wooOrderId = "",
  dateFrom = "",
  dateTo = "",
) {
  return loadAdmin<AdminWebhookDeliveryPage>(
    listPath("/api/v1/admin/commerce/webhooks", offset, q, {
      status,
      topic,
      ...(wooOrderId ? { woo_order_id: wooOrderId } : {}),
      date_from: dateFrom,
      date_to: dateTo,
    }),
  );
}

export function loadAdminCommerceWebhookDetail(inboxId: string) {
  return loadAdmin<AdminWebhookDeliveryDetail>(
    `/api/v1/admin/commerce/webhooks/${encodeURIComponent(inboxId)}`,
  );
}

export function loadAdminMatter(matterId: string) {
  return loadAdmin<AdminMatter>(`/api/v1/admin/matters/${encodeURIComponent(matterId)}`);
}

function bindingPath(matterIds: string[]) {
  const params = new URLSearchParams();
  for (const id of matterIds) {
    params.append("matter_id", id);
  }
  return `/api/v1/admin/matter-questionnaires?${params.toString()}`;
}

export async function loadMatterQuestionnaireBindings(matterIds: string[]) {
  if (matterIds.length === 0) {
    return { ok: true as const, map: new Map<string, MatterQuestionnaireBinding>() };
  }
  const result = await loadAdmin<{ bindings: MatterQuestionnaireBinding[] }>(bindingPath(matterIds), caseApiUrl);
  if (!result.ok) {
    return { ok: false as const, map: new Map<string, MatterQuestionnaireBinding>() };
  }
  const map = new Map<string, MatterQuestionnaireBinding>();
  for (const binding of result.data.bindings) {
    map.set(binding.matter_id, binding);
  }
  return { ok: true as const, map };
}

export function loadAdminStaff(offset = 0, q = "", role = "", dateFrom = "", dateTo = "") {
  return loadAdmin<Page<{ grants: AdminGrant[] }>>(
    listPath("/api/v1/admin/staff", offset, q, { role, date_from: dateFrom, date_to: dateTo }),
  );
}

export function loadAdminRoleCatalog() {
  return loadAdmin<RolePermissionCatalog>("/api/v1/admin/role-permissions", apiUrl, {
    redirectOnForbidden: false,
  });
}

export function loadAccessAudit(offset = 0, q = "", record = "", dateFrom = "", dateTo = "") {
  return loadAdmin<Page<{ events: AdminAuditEvent[] }>>(
    listPath("/api/v1/admin/audit", offset, q, { target_type: record, date_from: dateFrom, date_to: dateTo }),
    apiUrl,
    { redirectOnForbidden: false },
  );
}

export function loadCaseAudit(offset = 0, q = "", record = "", dateFrom = "", dateTo = "") {
  return loadAdmin<Page<{ events: AdminAuditEvent[] }>>(
    listPath("/api/v1/admin/audit", offset, q, { target_type: record, date_from: dateFrom, date_to: dateTo }),
    caseApiUrl,
    { redirectOnForbidden: false },
  );
}

export function loadQuestionnaires() {
  return loadAdmin<{ questionnaires: AdminQuestionnaire[] }>("/api/v1/admin/questionnaires", caseApiUrl);
}

export function loadQuestionnaireVersion(versionId: string) {
  return loadAdmin<QuestionnaireVersionDetail>(
    `/api/v1/admin/questionnaire-versions/${encodeURIComponent(versionId)}`,
    caseApiUrl,
  );
}

export function loadQuestionnaireDraft(draftId: string) {
  return loadAdmin<QuestionnaireDraft>(
    `/api/v1/admin/drafts/${encodeURIComponent(draftId)}`,
    caseApiUrl,
  );
}

