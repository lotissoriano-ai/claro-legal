import { FirmStatusActions, MembershipActions } from "@/components/admin/MembershipActions";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminFirm, loadAdminMe } from "@/lib/admin";
import { adminCopyForRoute } from "@/modules/m4-locale";

export default async function AdminFirmPage({
  params,
}: {
  params: Promise<{ locale: string; firmId: string }>;
}) {
  const { locale, firmId } = await params;
  const c = adminCopyForRoute(locale);
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminFirm(firmId)]);
  const permissions = me.ok ? me.data.permissions : [];

  return (
    <DashboardShell title={c.firm.title} subtitle={c.firm.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      {result.ok ? (
        <>
          <Panel title={result.data.name}>
            <p className="timeline-meta">
              {result.data.status} · {c.common.revision} {result.data.revision}
            </p>
            {permissions.includes("firms.manage_status") ? (
              <FirmStatusActions locale={locale} firmId={result.data.id} status={result.data.status} revision={result.data.revision} />
            ) : null}
          </Panel>
          <Panel title={c.firm.membersPanel}>
            {result.data.members.map((member) => (
              <div key={member.membership_id} className="matter-row">
                <div>
                  <div className="matter-row-title">{member.email ?? c.common.noEmail}</div>
                  <div className="matter-row-sub">
                    {member.role} · {member.status}
                  </div>
                </div>
                {permissions.includes("firms.manage_members") ? (
                  <MembershipActions
                    locale={locale}
                    firmId={result.data.id}
                    membershipId={member.membership_id}
                    status={member.status}
                    role={member.role}
                    revision={member.revision}
                  />
                ) : null}
              </div>
            ))}
          </Panel>
        </>
      ) : (
        <Panel title={c.firm.firmPanelFallback}>
          <p className="timeline-meta">{result.message}</p>
        </Panel>
      )}
    </DashboardShell>
  );
}