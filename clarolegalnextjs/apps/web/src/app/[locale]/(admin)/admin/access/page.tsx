import { roleLabel, roleLabelsFromCatalog } from "@/components/admin/staffRoles";
import { RoleAccessPanel } from "@/components/admin/RoleAccessPanel";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminRoleCatalog } from "@/lib/admin";

export default async function AdminAccessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [nav, me, catalog] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminRoleCatalog()]);

  const canManage = me.ok && me.data.permissions.includes("access.roles_manage");
  const roleLabels = catalog.ok ? roleLabelsFromCatalog(catalog.data) : undefined;

  return (
    <DashboardShell
      title="Role access"
      subtitle="Add roles, edit permissions, and delete roles with no assignments."
      role={adminConsoleRole(me.ok ? me.data : null)}
      nav={nav}
    >
      {!catalog.ok ? (
        <Panel title="Catalog">
          <p className="audit-empty">{catalog.message}</p>
        </Panel>
      ) : (
        <>
          <Panel title="Your access">
            <p className="timeline-meta" style={{ marginTop: 0 }}>
              {catalog.data.note}
            </p>
            {me.ok ? (
              <p className="timeline-meta">
                Signed-in roles: {me.data.roles.length ? me.data.roles.map((r) => roleLabel(r, roleLabels)).join(", ") : "none"}
                {" · "}
                Console: {adminConsoleRole(me.data)}
                {" · "}
                {me.data.permissions.length} effective permissions
              </p>
            ) : null}
          </Panel>
          <Panel title="Staff roles">
            <RoleAccessPanel catalog={catalog.data} canManage={canManage} />
          </Panel>
          <p className="timeline-meta">
            Client and law-firm portal accounts are end users; only SuperAdmin may create them manually. Staff roles
            cannot grant <strong>platform administrator</strong> unless the grantor already holds every permission that
            role carries.
          </p>
        </>
      )}
    </DashboardShell>
  );
}
