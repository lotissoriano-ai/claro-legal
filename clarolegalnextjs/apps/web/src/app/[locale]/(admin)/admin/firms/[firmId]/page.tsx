import { FirmStatusActions, MembershipActions } from "@/components/admin/MembershipActions";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminFirm, loadAdminMe } from "@/lib/admin";

export default async function AdminFirmPage({
  params,
}: {
  params: Promise<{ locale: string; firmId: string }>;
}) {
  const { locale, firmId } = await params;
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminFirm(firmId)]);
  const permissions = me.ok ? me.data.permissions : [];

  return (
    <DashboardShell title="Firm" subtitle="Membership changes do not change a person's own account." role={adminConsoleRole(me.ok ? me.data : null)} nav={nav}>
      {result.ok ? (
        <>
          <Panel title={result.data.name}>
            <p className="timeline-meta">{result.data.status} · revision {result.data.revision}</p>
            {permissions.includes("firms.manage_status") ? (
              <FirmStatusActions firmId={result.data.id} status={result.data.status} revision={result.data.revision} />
            ) : null}
          </Panel>
          <Panel title="Members">
            {result.data.members.map((member) => (
              <div key={member.membership_id} className="matter-row">
                <div>
                  <div className="matter-row-title">{member.email ?? "No email"}</div>
                  <div className="matter-row-sub">{member.role} · {member.status}</div>
                </div>
                {permissions.includes("firms.manage_members") ? (
                  <MembershipActions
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
        <Panel title="Firm">
          <p className="timeline-meta">{result.message}</p>
        </Panel>
      )}
    </DashboardShell>
  );
}
