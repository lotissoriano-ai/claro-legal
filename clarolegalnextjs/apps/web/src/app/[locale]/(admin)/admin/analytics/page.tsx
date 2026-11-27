import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminSummary } from "@/lib/admin";
import { adminCopyForRoute } from "@/modules/m4-locale";

export default async function AdminAnalyticsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = adminCopyForRoute(locale);
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminSummary()]);
  const summary = result.ok ? result.data : { users: 0, firms: 0, matters: 0, entitlements: 0 };

  return (
    <DashboardShell
      title={c.analytics.title}
      subtitle={c.analytics.subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <div className="stats-grid">
        <StatCard label={c.stats.users} value={String(summary.users)} hint={c.stats.usersHintShort} />
        <StatCard label={c.stats.firms} value={String(summary.firms)} hint={c.stats.firmsHintShort} />
        <StatCard label={c.stats.cases} value={String(summary.matters)} hint={c.stats.casesHintShort} />
        <StatCard label={c.stats.entitlements} value={String(summary.entitlements)} hint={c.stats.entitlementsHintShort} />
      </div>
      <Panel title={c.analytics.scopePanel}>
        <p className="timeline-meta" style={{ margin: 0 }}>
          {result.ok ? c.analytics.scopeBody : result.message}
        </p>
      </Panel>
    </DashboardShell>
  );
}