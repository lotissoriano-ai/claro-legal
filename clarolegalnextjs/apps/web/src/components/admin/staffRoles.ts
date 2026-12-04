/** Staff role labels (shared — safe for Server Components). */

import type { AppLanguage } from "@/lib/locale";
import { adminPortalCopy } from "@/modules/m4-locale/copy/adminPortal";

export type RoleCatalogLike = {
  roles: { role: string; label: string }[];
};

export const STAFF_ROLES = [
  { value: "support", label: "Support" },
  { value: "content", label: "Content" },
  { value: "questionnaire_copy", label: "Questionnaire copy editor" },
  { value: "access_manager", label: "Access manager" },
  { value: "case_reviewer", label: "Case reviewer" },
  { value: "sensitive_reviewer", label: "Sensitive reviewer" },
  { value: "platform_admin", label: "Platform administrator" },
] as const;

export type StaffRoleValue = (typeof STAFF_ROLES)[number]["value"];
export type StaffRoleOption = { value: string; label: string };

export function roleLabelsFromCatalog(catalog: RoleCatalogLike): Record<string, string> {
  return Object.fromEntries(catalog.roles.map((item) => [item.role, item.label]));
}

/** System roles use portal copy; custom roles keep catalog display names. */
export function mergedRoleLabels(
  catalog: RoleCatalogLike | null | undefined,
  language: AppLanguage,
): Record<string, string> {
  const system = adminPortalCopy(language).access.systemRoleLabels;
  const fromCatalog = catalog?.roles?.length ? roleLabelsFromCatalog(catalog) : {};
  return { ...fromCatalog, ...system };
}

export function staffRoleOptionsFromCatalog(
  catalog: RoleCatalogLike | null | undefined,
  language: AppLanguage,
): StaffRoleOption[] {
  const labels = mergedRoleLabels(catalog, language);
  const roles = catalog?.roles?.length
    ? catalog.roles
    : STAFF_ROLES.map((item) => ({ role: item.value, label: item.label }));
  return roles.map((item) => ({
    value: item.role,
    label: labels[item.role] ?? item.label,
  }));
}

export function roleLabel(role: string, labels?: Record<string, string>, language?: AppLanguage) {
  if (language) {
    const localized = adminPortalCopy(language).access.systemRoleLabels[role];
    if (localized) return localized;
  }
  if (labels?.[role]) {
    return labels[role];
  }
  return STAFF_ROLES.find((item) => item.value === role)?.label ?? role.replaceAll("_", " ");
}