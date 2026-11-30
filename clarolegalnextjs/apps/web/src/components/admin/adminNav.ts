import { adminCopyForRoute } from "@/modules/m4-locale";

export type AdminNavItem = {
  href: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  note?: string;
};

export function adminNav(
  locale: string,
  permissions: readonly string[],
  console?: "SuperAdmin" | "AdminStaff",
): AdminNavItem[] {
  const t = adminCopyForRoute(locale).nav;
  const items: AdminNavItem[] = [{ href: `/${locale}/admin/dashboard`, label: t.overview, icon: "◫" }];
  const firmsLabel = console === "SuperAdmin" ? t.firmUsers : t.firms;
  const gated: { permission: string; href: string; label: string; icon: string }[] = [
    { permission: "users.view", href: `/${locale}/admin/users`, label: t.users, icon: "◎" },
    { permission: "firms.view", href: `/${locale}/admin/firms`, label: firmsLabel, icon: "⌂" },
    { permission: "matters.view", href: `/${locale}/admin/matters`, label: t.cases, icon: "§" },
    { permission: "entitlements.view", href: `/${locale}/admin/entitlements`, label: t.entitlements, icon: "▤" },
    { permission: "questionnaire.view", href: `/${locale}/admin/questionnaires`, label: t.questionnaires, icon: "¶" },
    { permission: "audit.view", href: `/${locale}/admin/audit`, label: t.audit, icon: "☰" },
    { permission: "staff.view", href: `/${locale}/admin/staff`, label: t.staff, icon: "✳" },
    {
      permission: "access.roles_view",
      href: `/${locale}/admin/access`,
      label: t.roleAccess,
      icon: "⊞",
    },
    { permission: "analytics.view", href: `/${locale}/admin/analytics`, label: t.analytics, icon: "▦" },
  ];
  for (const item of gated) {
    if (permissions.includes(item.permission)) {
      items.push({ href: item.href, label: item.label, icon: item.icon });
    }
  }
  for (const stub of [
    { path: "documents", label: t.documents },
    { path: "notifications", label: t.notifications },
    { path: "support", label: t.support },
  ]) {
    items.push({
      href: `/${locale}/admin/${stub.path}`,
      label: stub.label,
      disabled: true,
      note: t.pendingNote,
    });
  }
  return items;
}
