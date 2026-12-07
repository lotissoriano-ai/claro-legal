import Link from "next/link";
import { AdminActivityDateToolbar } from "@/components/admin/AdminActivityDateToolbar";
import { StatusPill } from "@/components/admin/StatusPill";
import { readQuery } from "@/components/admin/listQuery";
import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminSummary } from "@/lib/admin";
import { adminCopyForRoute, adminListChrome } from "@/modules/m4-locale";

function formatWhen(value: string | null | undefined, locale: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === "es" ? "es" : "en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ date_from?: string; date_to?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const dateFrom = readQuery(query.date_from, 10);
  const dateTo = readQuery(query.date_to, 10);
  const c = adminCopyForRoute(locale);
  const { copy: chrome, toolbar } = adminListChrome(locale);
  const path = `/${locale}/admin/dashboard`;
  const [nav, me, result] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminSummary(dateFrom, dateTo),
  ]);

  const summary = result.ok
    ? result.data
    : { users: 0, firms: 0, matters: 0, entitlements: 0, recent_matters: [] };
  const filtered = Boolean(dateFrom || dateTo);
  const recentMatters = summary.recent_matters ?? [];

  return (
    <DashboardShell
      title={c.dashboard.title}
      subtitle={c.dashboard.subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <div className="admin-list-filters">
        <AdminActivityDateToolbar
          path={path}
          dateFrom={dateFrom}
          dateTo={dateTo}
          activityFromLabel={chrome.cases.activityFrom}
          activityToLabel={chrome.cases.activityTo}
          submitLabel={toolbar.submit}
          hiddenFields={[]}
        />
      </div>

      <div className="stats-grid">
        <StatCard label={c.stats.users} value={String(summary.users)} hint={c.stats.usersHintDb} />
        <StatCard label={c.stats.firms} value={String(summary.firms)} hint={c.stats.firmsHintDb} />
        <StatCard label={c.stats.cases} value={String(summary.matters)} hint={c.stats.casesHintDb} />
        <StatCard label={c.stats.entitlements} value={String(summary.entitlements)} hint={c.stats.entitlementsHintDb} />
      </div>
      {filtered ? <p className="timeline-meta">{c.dashboard.activityWindowHint}</p> : null}

      <Panel title={c.dashboard.recentActivityPanel}>
        {recentMatters.length === 0 ? (
          <p className="audit-empty">{c.dashboard.recentActivityEmpty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{chrome.cases.colClient}</th>
                  <th scope="col">{chrome.cases.colPackage}</th>
                  <th scope="col">{chrome.cases.colOwnerType}</th>
                  <th scope="col">{chrome.cases.colStatus}</th>
                  <th scope="col">{c.analytics.localeFilterLabel}</th>
                  <th scope="col">{c.dashboard.colLastUpdated}</th>
                </tr>
              </thead>
              <tbody>
                {recentMatters.map((matter) => (
                  <tr key={matter.id}>
                    <td>
                      <Link className="admin-link" href={`/${locale}/admin/matters/${matter.id}`}>
                        {matter.client_name?.trim() || c.common.client}
                      </Link>
                    </td>
                    <td>{matter.package_name}</td>
                    <td>
                      {matter.owner_kind === "firm"
                        ? chrome.cases.ownerFirm
                        : matter.owner_kind === "individual"
                          ? chrome.cases.ownerIndividual
                          : c.common.unassigned}
                    </td>
                    <td>
                      <StatusPill value={matter.status} locale={locale} />
                    </td>
                    <td>{(matter.preferred_locale ?? "en").toUpperCase()}</td>
                    <td className="audit-when">{formatWhen(matter.updated_at, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {!result.ok ? <p className="audit-empty">{result.message}</p> : null}
    </DashboardShell>
  );
}