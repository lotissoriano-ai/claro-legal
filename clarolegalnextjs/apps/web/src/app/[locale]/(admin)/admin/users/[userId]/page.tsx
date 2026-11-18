import { AccountActions } from "@/components/admin/AccountActions";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminUser } from "@/lib/admin";

export default async function AdminUserPage({
  params,
}: {
  params: Promise<{ locale: string; userId: string }>;
}) {
  const { locale, userId } = await params;
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminUser(userId)]);
  const canManage = me.ok && me.data.permissions.includes("users.manage_status");
  const canDelete = me.ok && me.data.permissions.includes("users.delete");

  return (
    <DashboardShell title="User" subtitle="Account status is stored here. The password is not." role={adminConsoleRole(me.ok ? me.data : null)} nav={nav}>
      {result.ok ? (
        <>
          <Panel title={result.data.email ?? "No email"}>
            <p className="timeline-meta">
              {result.data.status} · revision {result.data.revision}
              {result.data.is_platform_admin ? " · platform administrator" : ""}
            </p>
            <AccountActions
              userId={result.data.id}
              status={result.data.status}
              revision={result.data.revision}
              canManage={canManage}
              canDelete={canDelete}
            />
          </Panel>
          <Panel title="Firm memberships">
            {result.data.memberships.length === 0 ? (
              <p className="timeline-meta">No firm memberships.</p>
            ) : (
              result.data.memberships.map((membership) => (
                <p key={membership.membership_id} className="timeline-meta">
                  {membership.firm_name} · {membership.role} · {membership.status}
                </p>
              ))
            )}
          </Panel>
          <Panel title="Entitlements">
            <p className="timeline-meta">Application access only. Purchases are managed in WooCommerce.</p>
            {result.data.entitlements.length === 0 ? (
              <p className="timeline-meta">No entitlements.</p>
            ) : (
              result.data.entitlements.map((item) => (
                <p key={item.entitlement_id} className="timeline-meta">
                  {item.package_name} · {item.status}
                  {item.expires_at ? ` · until ${item.expires_at}` : ""}
                </p>
              ))
            )}
          </Panel>
        </>
      ) : (
        <Panel title="User">
          <p className="timeline-meta">{result.message}</p>
        </Panel>
      )}
    </DashboardShell>
  );
}
