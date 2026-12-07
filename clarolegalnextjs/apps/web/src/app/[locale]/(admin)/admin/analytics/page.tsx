import { redirect } from "next/navigation";
import { AnalyticsBreakdown, recordToItems, recordToItemsByCount } from "@/components/admin/AnalyticsBreakdown";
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

const emptyOwners = {
  individual: 0,
  firm: 0,
  unassigned: 0,
};

const emptyAnalytics: AdminAnalyticsSummary = {
  users: 0,
  firms: 0,
  matters: 0,
  entitlements: 0,
  engagement: emptyEngagement,
  matters_by_owner: emptyOwners,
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
  const owners = summary.matters_by_owner ?? emptyOwners;
  const empty = c.analytics.breakdownEmpty;

  return (
    <DashboardShell
      title={c.analytics.title}
      subtitle={c.analytics.subtitle}
      role={adminConsoleRole(me.data, locale)}
      nav={nav}
    >
      <div className="analytics-page">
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
            <div className="stats-grid stats-grid--analytics-kpis">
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

          {summary.matters_recent ? (
            <Panel title={c.analytics.recentPanel} hint={c.analytics.recentPanelHint}>
              <div className="stats-grid stats-grid--analytics-recent">
                <StatCard
                  label={c.analytics.recentTab7}
                  value={String(summary.matters_recent.last_7_days)}
                  hint={c.analytics.recentTab7Hint}
                  detail={c.analytics.recentCaption7(summary.matters_recent.last_7_days)}
                />
                <StatCard
                  label={c.analytics.recentTab30}
                  value={String(summary.matters_recent.last_30_days)}
                  hint={c.analytics.recentTab30Hint}
                  detail={c.analytics.recentCaption30(summary.matters_recent.last_30_days)}
                />
              </div>
            </Panel>
          ) : null}
        </div>

        <div className="admin-breakdown-grid admin-breakdown-grid--analytics">
          <Panel title={c.analytics.ownerPanel}>
            <AnalyticsBreakdown
              empty={empty}
              items={[
                { key: c.analytics.ownerIndividual, count: owners.individual },
                { key: c.analytics.ownerFirm, count: owners.firm },
              ]}
            />
          </Panel>
          <Panel title={c.analytics.matterTypePanel}>
            <AnalyticsBreakdown empty={empty} items={recordToItemsByCount(summary.matters_by_type)} />
          </Panel>
          <Panel title={c.analytics.staffRolesPanel}>
            <AnalyticsBreakdown empty={empty} items={recordToItems(summary.staff_by_role)} />
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}