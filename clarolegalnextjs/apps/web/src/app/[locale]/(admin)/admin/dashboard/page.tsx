import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminSummary } from "@/lib/admin";

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminSummary()]);
  const summary = result.ok
    ? result.data
    : { users: 0, firms: 0, matters: 0, entitlements: 0 };

  return (
    <DashboardShell
      title="Operations center"
      subtitle="Staff access. Counts come from the clarolegal database."
      role={adminConsoleRole(me.ok ? me.data : null)}
      nav={nav}
    >
      <div className="stats-grid">
        <StatCard label="Users" value={String(summary.users)} hint="Accounts in Postgres" />
        <StatCard label="Law firms" value={String(summary.firms)} hint="Local firms, not PropelAuth orgs" />
        <StatCard label="Cases" value={String(summary.matters)} hint="Cases on the platform" />
        <StatCard label="Entitlements" value={String(summary.entitlements)} hint="Active application access" />
      </div>
      <Panel title="Access">
        {result.ok ? (
          <p className="timeline-meta" style={{ margin: 0 }}>
            This login can see every account and every case. Client and law firm logins cannot open this portal.
          </p>
        ) : (
          <p className="timeline-meta" style={{ margin: 0 }}>{result.message}</p>
        )}
      </Panel>
    </DashboardShell>
  );
}
