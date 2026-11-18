import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminSummary } from "@/lib/admin";

export default async function AdminAnalyticsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminSummary()]);
  const summary = result.ok ? result.data : { users: 0, firms: 0, matters: 0, entitlements: 0 };

  return (
    <DashboardShell
      title="Analytics"
      subtitle="Application counts only. No revenue."
      role={adminConsoleRole(me.ok ? me.data : null)}
      nav={nav}
    >
      <div className="stats-grid">
        <StatCard label="Users" value={String(summary.users)} hint="Accounts" />
        <StatCard label="Firms" value={String(summary.firms)} hint="Law firms" />
        <StatCard label="Cases" value={String(summary.matters)} hint="Cases on the platform" />
        <StatCard label="Entitlements" value={String(summary.entitlements)} hint="Active application access" />
      </div>
      <Panel title="Scope">
        <p className="timeline-meta" style={{ margin: 0 }}>
          {result.ok
            ? "These counts come from the application database. Purchases stay in WooCommerce."
            : result.message}
        </p>
      </Panel>
    </DashboardShell>
  );
}
