import { redirect, unstable_rethrow } from "next/navigation";
import { getAccessTokenAsync, getUserOrRedirect } from "@propelauth/nextjs/server/app-router";
import { signInRedirectUrl } from "@/lib/signIn";
import { adminNav } from "@/components/admin/adminNav";
import { adminPortalCopy } from "@/modules/m4-locale";
import { languageOf, type AppLanguage } from "@/lib/locale";
import { requireEnv } from "@/lib/requiredEnv";
import { displayLanguageFromRequest } from "@/lib/requestLocale";

export type AdminSummary = {
  users: number;
  firms: number;
  matters: number;
  entitlements: number;
};

export type AdminUser = {
  id: string;
  email: string | null;
  display_name: string | null;
  status: string;
  revision: number;
  is_platform_admin: boolean;
  has_client: boolean;
  has_firm: boolean;
  has_staff: boolean;
  primary_firm_name?: string | null;
  firm_client_count?: number;
};

export type AdminMatter = {
  id: string;
  client_name: string | null;
  jurisdiction_code: string;
  matter_type_code: string;
  status: string;
  package_name: string;
  firm_name: string | null;
  owner_email: string | null;
  owner_kind?: "individual" | "firm" | null;
  handler_email?: string | null;
};

export type MatterQuestionnaireBinding = {
  matter_id: string;
  version_id: string;
  version: number;
  synthetic: boolean;
};

export type AdminMembership = {
  membership_id: string;
  firm_id: string;
  firm_name?: string;
  firm_status?: string;
  user_id?: string;
  email?: string | null;
  role: string;
  status: string;
  revision: number;
};

export type AdminEntitlement = {
  entitlement_id: string;
  matter_id: string | null;
  package_name: string;
  package_audience?: string | null;
  status: string;
  expires_at: string | null;
  revision: number;
  user_id?: string | null;
  email?: string | null;
  grantee_email?: string | null;
  client_name?: string | null;
  firm_id?: string | null;
  firm_name?: string | null;
};

export type AdminUserDetail = AdminUser & {
  memberships: AdminMembership[];
  entitlements: AdminEntitlement[];
};

export type AdminFirm = {
  id: string;
  name: string;
  status: string;
  revision: number;
  member_count: number;
};

export type AdminFirmDetail = {
  id: string;
  name: string;
  status: string;
  revision: number;
  members: AdminMembership[];
  entitlements: AdminEntitlement[];
};

export type AdminGrant = {
  grant_id: string;
  user_id: string;
  email: string | null;
  display_name: string | null;
  role: string;
  granted_at?: string;
  granted_reason?: string | null;
};

export type AdminAuditEvent = {
  id: number;
  occurred_at: string;
  actor_email?: string | null;
  actor_user_id: string | null;
  action: string;
  target_type: string;
  target_id: string;
  reason: string | null;
};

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

export function loadAdminSummary() {
  return loadAdmin<AdminSummary>("/api/v1/admin/summary");
}

export type Page<T> = { total: number; limit: number; offset: number } & T;

export type AdminMe = {
  permissions: string[];
  roles: string[];
  console: "SuperAdmin" | "AdminStaff";
};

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
  return adminNav(locale, me.ok ? me.data.permissions : [], me.ok ? me.data.console : undefined);
}

export type AdminFirmUserClients = {
  user: { id: string; email: string | null; display_name: string | null };
  matters: AdminMatter[];
};

export function loadAdminFirmUserClients(userId: string) {
  return loadAdmin<AdminFirmUserClients>(`/api/v1/admin/users/${encodeURIComponent(userId)}/firm-clients`);
}

export function adminIsSuperAdmin(me: AdminMe | null | undefined): boolean {
  return me?.console === "SuperAdmin" || Boolean(me?.roles?.includes("platform_admin"));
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

export function loadAdminUsers(offset = 0, q = "", status = "", portal = "") {
  return loadAdmin<Page<{ users: AdminUser[] }>>(listPath("/api/v1/admin/users", offset, q, { status, portal }));
}

/** Active staff-console accounts (no client / law-firm portal) for role grants. */
export function loadStaffGrantCandidates(q = "") {
  const params = new URLSearchParams({ limit: "100", offset: "0", status: "active", portal: "staff" });
  if (q) params.set("q", q);
  return loadAdmin<Page<{ users: AdminUser[] }>>(`/api/v1/admin/users?${params.toString()}`);
}

export function loadAdminMatters(offset = 0, q = "", status = "", owner = "") {
  return loadAdmin<Page<{ matters: AdminMatter[] }>>(
    listPath("/api/v1/admin/matters", offset, q, { status, owner }),
  );
}

const MATTER_SCAN_CAP = 5000;
const BINDING_CHUNK = 100;

/** Filter cases by questionnaire activation (bindings live in Case API). */
export async function loadAdminMattersByQuestionnaireTab(
  offset: number,
  q: string,
  status: string,
  owner: string,
  tab: "activated" | "pending",
) {
  const matters: AdminMatter[] = [];
  let scanOffset = 0;
  let platformTotal = 0;
  for (;;) {
    const batch = await loadAdminMatters(scanOffset, q, status, owner);
    if (!batch.ok) {
      return { ok: false as const, message: batch.message, bindings: new Map<string, MatterQuestionnaireBinding>() };
    }
    platformTotal = batch.data.total;
    matters.push(...batch.data.matters);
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
    },
    bindings,
  };
}

export function loadAdminUser(userId: string) {
  return loadAdmin<AdminUserDetail>(`/api/v1/admin/users/${encodeURIComponent(userId)}`);
}

export function loadAdminFirms(offset = 0, q = "", status = "") {
  return loadAdmin<Page<{ firms: AdminFirm[] }>>(listPath("/api/v1/admin/firms", offset, q, { status }));
}

export function loadAdminFirm(firmId: string) {
  return loadAdmin<AdminFirmDetail>(`/api/v1/admin/firms/${encodeURIComponent(firmId)}`);
}

export function loadAdminEntitlements(offset = 0, q = "", status = "") {
  return loadAdmin<Page<{ entitlements: AdminEntitlement[]; note: string; precedence: string }>>(
    listPath("/api/v1/admin/entitlements", offset, q, { status }),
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

export function loadAdminStaff(offset = 0, q = "", role = "") {
  return loadAdmin<Page<{ grants: AdminGrant[] }>>(listPath("/api/v1/admin/staff", offset, q, { role }));
}

export type RolePermissionCatalog = {
  modules: string[];
  module_permissions: Record<string, string[]>;
  roles: {
    role: string;
    label: string;
    permissions: string[];
    modules: Record<string, string[]>;
    is_system?: boolean;
    editable?: boolean;
    deletable?: boolean;
    active_grants?: number;
    revoked_grants?: number;
  }[];
  editable: boolean;
  note: string;
};

export function loadAdminRoleCatalog() {
  return loadAdmin<RolePermissionCatalog>("/api/v1/admin/role-permissions", apiUrl, {
    redirectOnForbidden: false,
  });
}

export function loadAccessAudit(offset = 0, q = "", record = "") {
  return loadAdmin<Page<{ events: AdminAuditEvent[] }>>(listPath("/api/v1/admin/audit", offset, q, { target_type: record }));
}

export function loadCaseAudit(offset = 0, q = "", record = "") {
  return loadAdmin<Page<{ events: AdminAuditEvent[] }>>(
    listPath("/api/v1/admin/audit", offset, q, { target_type: record }),
    caseApiUrl,
  );
}

export type Localized = { en?: string; es?: string } | null;

export type QuestionnaireVersionSummary = {
  version_id: string;
  version: number;
  status: "draft" | "published" | "retired";
  published_at: string | null;
  customer_approvals: number;
};

export type AdminQuestionnaire = {
  code: string;
  title: Localized;
  synthetic: boolean;
  versions: QuestionnaireVersionSummary[];
};

export type RuleValue = unknown;

export type OptionSource = {
  kind: "lookup" | "pack" | "none";
  binding: string | null;
  dataset: string | null;
  dataset_version: number | null;
  item_count: number;
};

export type ViewerOption = { value: string; label: Localized; visibility: RuleValue };

export type ViewerQuestion = {
  position: number;
  key: string;
  type: string;
  label: Localized;
  help: Localized;
  required: RuleValue;
  visibility: RuleValue;
  validation: RuleValue;
  option_source: OptionSource;
  options: ViewerOption[];
};

export type ViewerStep = {
  position: number;
  key: string;
  title: Localized;
  repeat_group: string | null;
  visibility: RuleValue;
  questions: ViewerQuestion[];
};

export type ViewerSection = {
  position: number;
  key: string;
  title: Localized;
  intro: Localized;
  visibility: RuleValue;
  steps: ViewerStep[];
};

export type ViewerDependency = {
  kind: string;
  source: { type: string; key: string };
  target: { type: string; key: string; question?: string };
};

export type QuestionnaireVersionDetail = {
  version_id: string;
  questionnaire: { code: string; title: Localized; synthetic: boolean };
  version: { number: number; status: string; published_at: string | null };
  integrity: { stored_checksum: string | null; recomputed_checksum: string; matches: boolean };
  approval: {
    state: "synthetic" | "approved" | "not_approved";
    message: string;
    approvals: {
      approval_id: string;
      jurisdiction_code: string;
      matter_type_code: string;
      approved_at: string;
    }[];
  };
  lookups: Record<
    string,
    {
      dataset: string;
      dataset_version: number;
      status: string | null;
      items: { value: string; label: Localized; attributes: RuleValue }[];
    }
  >;
  repeat_groups: { key: string; label: Localized; min_items: number; max_items: number; parent: string | null }[];
  sections: ViewerSection[];
  dependencies: ViewerDependency[];
  translations: { locales: string[]; gaps: { where: string; missing: string[] }[]; complete: boolean };
  counts: { sections: number; steps: number; questions: number; options: number; dependencies: number };
};

export function loadQuestionnaires() {
  return loadAdmin<{ questionnaires: AdminQuestionnaire[] }>("/api/v1/admin/questionnaires", caseApiUrl);
}

export function loadQuestionnaireVersion(versionId: string) {
  return loadAdmin<QuestionnaireVersionDetail>(
    `/api/v1/admin/questionnaire-versions/${encodeURIComponent(versionId)}`,
    caseApiUrl,
  );
}

export type DraftAnswerType = { code: string; option_source: "none" | "options" | "lookup"; accepts_answer: boolean };

export type DraftQuestion = {
  key: string;
  type: string;
  label: Localized;
  help: Localized;
  required: RuleValue;
  visibility?: RuleValue;
  validation?: Record<string, unknown>;
  options: { value: string; label: Localized }[];
  lookup: string | null;
};

export type QuestionnaireDraft = {
  id: string;
  code: string;
  base_version_id: string;
  revision: number;
  has_unpublished_edits?: boolean;
  status: "open" | "published" | "discarded";
  published_version_id: string | null;
  pack: {
    code: string;
    synthetic?: boolean;
    title: Localized;
    lookups?: { binding: string; dataset: string; dataset_version: number }[];
    sections: {
      key: string;
      title: Localized;
      steps: { key: string; title: Localized; questions: DraftQuestion[] }[];
    }[];
  };
  answer_types: DraftAnswerType[];
  visibility: string;
};

export function loadQuestionnaireDraft(draftId: string) {
  return loadAdmin<QuestionnaireDraft>(
    `/api/v1/admin/drafts/${encodeURIComponent(draftId)}`,
    caseApiUrl,
  );
}

export function isSuperAdminPortalUser(user: AdminUser): boolean {
  return user.is_platform_admin;
}

export function accessLabel(user: AdminUser): string {
  const parts: string[] = [];
  if (isSuperAdminPortalUser(user)) {
    parts.push("SuperAdmin");
  } else if (user.has_staff) {
    parts.push("AdminStaff");
  }
  if (user.has_firm) {
    parts.push("Law firm");
  }
  if (user.has_client) {
    parts.push("Client");
  }
  return parts.length > 0 ? parts.join(" · ") : "No portal";
}
