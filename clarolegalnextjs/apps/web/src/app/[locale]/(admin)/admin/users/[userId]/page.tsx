import { AccountActions } from "@/components/admin/AccountActions";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminUser } from "@/lib/admin";
import { adminCopyForRoute } from "@/modules/m4-locale";

export default async function AdminUserPage({
  params,
}: {
  params: Promise<{ locale: string; userId: string }>;
}) {
  const { locale, userId } = await params;
  const c = adminCopyForRoute(locale);
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminUser(userId)]);
  const canManage = me.ok && me.data.permissions.includes("users.manage_status");
  const canDelete = me.ok && me.data.permissions.includes("users.delete");

  return (
    <DashboardShell title={c.user.title} subtitle={c.user.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      {result.ok ? (
        <>
          <Panel title={result.data.email ?? c.common.noEmail}>
            <p className="timeline-meta">
              {result.data.status} · {c.common.revision} {result.data.revision}
              {result.data.is_platform_admin ? ` · ${c.common.platformAdmin}` : ""}
            </p>
            <AccountActions
              locale={locale}
              userId={result.data.id}
              status={result.data.status}
              revision={result.data.revision}
              canManage={canManage}
              canDelete={canDelete}
            />
          </Panel>
          <Panel title={c.users.membershipsPanel}>
            {result.data.memberships.length === 0 ? (
              <p className="timeline-meta">{c.users.noMemberships}</p>
            ) : (
              result.data.memberships.map((membership) => (
                <p key={membership.membership_id} className="timeline-meta">
                  {membership.firm_name} · {membership.role} · {membership.status}
                </p>
              ))
            )}
          </Panel>
          <Panel title={c.users.entitlementsPanel}>
            <p className="timeline-meta">{c.users.entitlementsNote}</p>
            {result.data.entitlements.length === 0 ? (
              <p className="timeline-meta">{c.users.noEntitlements}</p>
            ) : (
              result.data.entitlements.map((item) => (
                <p key={item.entitlement_id} className="timeline-meta">
                  {item.package_name} · {item.status}
                  {item.expires_at ? ` · ${c.common.until} ${item.expires_at}` : ""}
                </p>
              ))
            )}
          </Panel>
        </>
      ) : (
        <Panel title={c.users.userPanelFallback}>
          <p className="timeline-meta">{result.message}</p>
        </Panel>
      )}
    </DashboardShell>
  );
}