import { redirect } from "next/navigation";
import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import {
  adminCanViewAnalytics,
  adminConsoleRole,
  adminNavigation,
  loadAdminAnalyticsSummary,
  loadAdminMe,
  normalizeAnalyticsEngagement,
} from "@/lib/admin";
import type { AdminAnalyticsEngagement, AdminAnalyticsSummary } from "@/lib/adminTypes";
import { adminCopyForRoute } from "@/modules/m4-locale";

const emptyEngagement: AdminAnalyticsEngagement = {
  total: 0,
  not_started: 0,
  started: 0,
  open: 0,
  complete: 0,
  other: 0,
};

const emptyAnalytics: AdminAnalyticsSummary = {
  users: 0,
  firms: 0,
  matters: 0,
  entitlements: 0,
  engagement: emptyEngagement,
  matters_by_owner: { individual: 0, firm: 0, unassigned: 0 },
  matters_by_locale: {},
};

export default async function AdminAnalyticsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = adminCopyForRoute(locale);

  const [nav, me, summaryResult] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminAnalyticsSummary(),
  ]);

  if (!me.ok || !adminCanViewAnalytics(me.data)) {
    redirect(`/${locale}/admin/dashboard`);
  }

  const summary = summaryResult.ok ? summaryResult.data : emptyAnalytics;
  const engagementCounts = summaryResult.ok
    ? normalizeAnalyticsEngagement(summary.engagement)
    : emptyEngagement;
  return (
    <DashboardShell
      title={c.analytics.title}
      subtitle={c.analytics.subtitle}
      role={adminConsoleRole(me.data, locale)}
      nav={nav}
    >
      <div className="analytics-page analytics-page--streamlined">
        <section className="analytics-overview" aria-label={c.analytics.scopePanel}>
          <StatCard
            variant="kpi"
            label={c.stats.cases}
            value={String(summary.matters)}
            hint={c.stats.casesHintDb}
          />
          <StatCard variant="kpi" label={c.stats.users} value={String(summary.users)} hint={c.stats.usersHintDb} />
          <StatCard variant="kpi" label={c.stats.firms} value={String(summary.firms)} hint={c.stats.firmsHintDb} />
          <StatCard
            variant="kpi"
            label={c.stats.entitlements}
            value={String(summary.entitlements)}
            hint={c.stats.entitlementsHintDb}
          />
        </section>

        <div className="analytics-page__primary">
          <Panel title={c.analytics.engagementPanel} hint={c.analytics.engagementSubtitle}>
            <div className="stats-grid stats-grid--analytics-kpis stats-grid--analytics-engagement">
              <StatCard
                label={c.analytics.notStarted}
                value={String(engagementCounts.not_started)}
                hint={c.analytics.notStartedHint}
              />
              <StatCard
                label={c.analytics.openCases}
                value={String(engagementCounts.open)}
                hint={c.analytics.openCasesHint}
              />
              <StatCard
                label={c.analytics.completeCases}
                value={String(engagementCounts.complete)}
                hint={c.analytics.completeCasesHint}
              />
            </div>
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}