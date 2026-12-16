import { adminCopyForRoute } from "@/modules/m4-locale";

export type AdminNavItem = {
  href: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  note?: string;
};

export function adminNav(locale: string, permissions: readonly string[]): AdminNavItem[] {
  const portal = adminCopyForRoute(locale);
  const t = portal.nav;
  const items: AdminNavItem[] = [{ href: `/${locale}/admin/dashboard`, label: t.overview, icon: "◫" }];
  const firmsLabel = t.firmUsers;
  const gated: { permission: string; altPermissions?: string[]; href: string; label: string; icon: string }[] = [
    { permission: "users.view", href: `/${locale}/admin/users`, label: t.users, icon: "◎" },
    { permission: "firms.view", href: `/${locale}/admin/firms`, label: firmsLabel, icon: "⌂" },
    { permission: "matters.view", href: `/${locale}/admin/matters`, label: t.cases, icon: "§" },
    { permission: "entitlements.view", href: `/${locale}/admin/entitlements`, label: t.entitlements, icon: "▤" },
    { permission: "webhooks.view", href: `/${locale}/admin/webhooks`, label: t.webhooks, icon: "⇄" },
    { permission: "questionnaire.view", href: `/${locale}/admin/questionnaires`, label: t.questionnaires, icon: "¶" },
    {
      permission: "audit.view_access",
      altPermissions: ["audit.view_cases", "audit.view"],
      href: `/${locale}/admin/audit`,
      label: t.audit,
      icon: "☰",
    },
    { permission: "staff.view", href: `/${locale}/admin/staff`, label: t.staff, icon: "✳" },
    {
      permission: "access.roles_view",
      href: `/${locale}/admin/access`,
      label: t.roleAccess,
      icon: "⊞",
    },
    { permission: "analytics.view", href: `/${locale}/admin/analytics`, label: t.analytics, icon: "▦" },
    { permission: "support.requests_view", href: `/${locale}/admin/support`, label: t.support, icon: "✉" },
    {
      permission: "notifications.settings_manage",
      href: `/${locale}/admin/notifications`,
      label: t.notifications,
      icon: "✉",
    },
  ];
  for (const item of gated) {
    const allowed =
      permissions.includes(item.permission) ||
      (item.altPermissions?.some((perm) => permissions.includes(perm)) ?? false);
    if (allowed) {
      items.push({ href: item.href, label: item.label, icon: item.icon });
    }
  }
  items.push({ href: `/${locale}/admin/account`, label: portal.common.account, icon: "⚙" });
  for (const stub of [
    { path: "documents", label: t.documents },
    { path: "notifications", label: t.notifications },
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
