export type AdminNavItem = {
  href: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  note?: string;
};

const pending = "Pending backend integration";

export function adminNav(locale: string, permissions: readonly string[]): AdminNavItem[] {
  const items: AdminNavItem[] = [{ href: `/${locale}/admin/dashboard`, label: "Overview", icon: "◫" }];
  const gated: { permission: string; href: string; label: string; icon: string }[] = [
    { permission: "users.view", href: `/${locale}/admin/users`, label: "Users", icon: "◎" },
    { permission: "firms.view", href: `/${locale}/admin/firms`, label: "Firms", icon: "⌂" },
    { permission: "matters.view", href: `/${locale}/admin/matters`, label: "Cases", icon: "§" },
    { permission: "entitlements.view", href: `/${locale}/admin/entitlements`, label: "Entitlements", icon: "▤" },
    { permission: "questionnaire.view", href: `/${locale}/admin/questionnaires`, label: "Questionnaires", icon: "¶" },
    { permission: "audit.view", href: `/${locale}/admin/audit`, label: "Audit", icon: "☰" },
    { permission: "staff.view", href: `/${locale}/admin/staff`, label: "Staff", icon: "✳" },
    {
      permission: "access.roles_view",
      href: `/${locale}/admin/access`,
      label: "Role access",
      icon: "⊞",
    },
  ];
  for (const item of gated) {
    if (permissions.includes(item.permission)) {
      items.push({ href: item.href, label: item.label, icon: item.icon });
    }
  }
  items.push({ href: `/${locale}/admin/analytics`, label: "Analytics", icon: "▦" });
  for (const label of ["Documents", "Notifications", "Support"]) {
    items.push({ href: `/${locale}/admin/${label.toLowerCase()}`, label, disabled: true, note: pending });
  }
  return items;
}
