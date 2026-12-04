import { mergedRoleLabels, roleLabel } from "@/components/admin/staffRoles";
import { RoleAccessPanel } from "@/components/admin/RoleAccessPanel";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminRoleCatalog } from "@/lib/admin";
import { adminCopyForRoute, adminRouteLanguage } from "@/modules/m4-locale";

export default async function AdminAccessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const c = adminCopyForRoute(locale);
  const [nav, me, catalog] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminRoleCatalog()]);

  const canManage = me.ok && me.data.permissions.includes("access.roles_manage");
  const lang = adminRouteLanguage(locale);
  const roleLabels = catalog.ok ? mergedRoleLabels(catalog.data, lang) : mergedRoleLabels(null, lang);

  return (
    <DashboardShell
      title={c.access.title}
      subtitle={c.access.subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      {!catalog.ok ? (
        <Panel title={c.access.catalog}>
          <p className="audit-empty">{catalog.message}</p>
        </Panel>
      ) : (
        <>
          <Panel title={c.access.yourAccess}>
            <p className="timeline-meta" style={{ marginTop: 0 }}>
              {c.access.catalogNote}
            </p>
            {me.ok ? (
              <p className="timeline-meta">
                {c.access.signedInRoles}: {me.data.roles.length ? me.data.roles.map((r) => roleLabel(r, roleLabels)).join(", ") : c.access.none}
                {" · "}
                {c.access.console}: {adminConsoleRole(me.data, locale)}
                {" · "}
                {c.access.effectivePermissions(me.data.permissions.length)}
              </p>
            ) : null}
          </Panel>
          <Panel title={c.access.staffRoles}>
            <RoleAccessPanel catalog={catalog.data} canManage={canManage} locale={locale} />
          </Panel>
          <p className="timeline-meta">{c.access.footnote}</p>
        </>
      )}
    </DashboardShell>
  );
}