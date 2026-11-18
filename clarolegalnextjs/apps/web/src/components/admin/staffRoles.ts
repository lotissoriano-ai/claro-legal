/** Staff role labels (shared — safe for Server Components). */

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

export function staffRoleOptionsFromCatalog(catalog: RoleCatalogLike | null): StaffRoleOption[] {
  if (!catalog?.roles?.length) {
    return STAFF_ROLES.map((item) => ({ value: item.value, label: item.label }));
  }
  return catalog.roles.map((item) => ({ value: item.role, label: item.label }));
}

export function roleLabel(role: string, labels?: Record<string, string>) {
  if (labels?.[role]) {
    return labels[role];
  }
  return STAFF_ROLES.find((item) => item.value === role)?.label ?? role.replaceAll("_", " ");
}
