import Link from "next/link";
import { redirect } from "next/navigation";
import { AnalyticsBreakdown, recordToItems, recordToItemsByCount } from "@/components/admin/AnalyticsBreakdown";
import { AnalyticsExportButton } from "@/components/admin/AnalyticsExportButton";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import {
  adminCanViewAnalytics,
  adminConsoleRole,
  adminNavigation,
  loadAdminAnalyticsList,
  loadAdminAnalyticsSummary,
  loadAdminMe,
  normalizeAnalyticsEngagement,
} from "@/lib/admin";
import type { AdminAnalyticsEngagement, AdminAnalyticsSummary } from "@/lib/adminTypes";
import { placeName } from "@/lib/matters";
import {
  adminAnalyticsCreatedWindows,
  adminAnalyticsEngagementFilters,
  adminCopyForRoute,
  adminListChrome,
  adminMatterStatusFilters,
} from "@/modules/m4-locale";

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

const analyticsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
  gap: "1rem",
} as const;

function formatCreatedAt(value: string | null | undefined, locale: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === "es" ? "es" : "en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function readCreatedDays(value: string | undefined): number {
  const parsed = Number(value ?? "30");
  if (!Number.isFinite(parsed)) return 30;
  if (parsed <= 0) return 0;
  return Math.min(365, Math.max(0, Math.trunc(parsed)));
}

export default async function AdminAnalyticsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    offset?: string;
    q?: string;
    status?: string;
    engagement?: string;
    locale?: string;
    owner?: string;
    created_days?: string;
    days?: string;
    date_from?: string;
    date_to?: string;
  }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const c = adminCopyForRoute(locale);
  const { language: lang, copy: casesCopy, toolbar, pager } = adminListChrome(locale);
  const path = `/${locale}/admin/analytics`;
  const STATUSES = adminMatterStatusFilters(lang);
  const ENGAGEMENT = adminAnalyticsEngagementFilters(lang);
  const WINDOWS = adminAnalyticsCreatedWindows(lang);

  const q = readQuery(query.q);
  const status = STATUSES.some((item) => item.value === readQuery(query.status, 20)) ? readQuery(query.status, 20) : "";
  const engagement = ENGAGEMENT.some((item) => item.value === readQuery(query.engagement, 20))
    ? readQuery(query.engagement, 20)
    : "";
  const langFilter = query.locale === "en" || query.locale === "es" ? query.locale : "";
  const owner = query.owner === "individual" || query.owner === "firm" ? query.owner : "";
  const createdDaysKey = query.created_days ?? query.days ?? "30";
  const createdDays = WINDOWS.some((item) => item.value === createdDaysKey)
    ? readCreatedDays(createdDaysKey)
    : 30;
  const dateFrom = readQuery(query.date_from, 10);
  const dateTo = readQuery(query.date_to, 10);
  const offset = pageOffset(query.offset);

  const [nav, me, summaryResult] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminAnalyticsSummary(),
  ]);

  if (!me.ok || !adminCanViewAnalytics(me.data)) {
    redirect(`/${locale}/admin/dashboard`);
  }

  const summary = summaryResult.ok ? summaryResult.data : emptyAnalytics;
  const summaryEngagement = normalizeAnalyticsEngagement(summary.engagement);
  const listResult = await loadAdminAnalyticsList(
    { offset, q, status, engagement, locale: langFilter, owner, createdDays, dateFrom, dateTo },
    summaryEngagement,
  );
  const engagementCounts = listResult.ok
    ? listResult.data.engagement
    : summaryResult.ok
      ? summaryEngagement
      : emptyEngagement;
  const owners = summary.matters_by_owner ?? emptyOwners;
  const empty = c.analytics.breakdownEmpty;
  const matters = listResult.ok ? listResult.data.matters : [];
  const listTotal = listResult.ok ? listResult.data.total : 0;

  return (
    <DashboardShell
      title={c.analytics.title}
      subtitle={c.analytics.subtitle}
      role={adminConsoleRole(me.data, locale)}
      nav={nav}
    >
      <Panel title={c.analytics.engagementPanel} hint={c.analytics.filterDateHint}>
        <div className="stats-grid">
          <StatCard label={c.analytics.started} value={String(engagementCounts.started)} hint={c.analytics.startedHint} />
          <StatCard label={c.analytics.notStarted} value={String(engagementCounts.not_started)} hint={c.analytics.notStartedHint} />
          <StatCard label={c.analytics.openCases} value={String(engagementCounts.open)} hint={c.analytics.openCasesHint} />
          <StatCard label={c.analytics.completeCases} value={String(engagementCounts.complete)} hint={c.analytics.completeCasesHint} />
          <StatCard label={c.analytics.otherStatus} value={String(engagementCounts.other)} hint={c.analytics.otherStatusHint} />
        </div>
        <p className="timeline-meta" style={{ margin: "0.75rem 0 0" }}>
          {c.analytics.engagementSubtitle}{" "}
          {listResult.ok ? (
            <span>
              ({c.analytics.filterDateHint}{" "}
              <strong>{listResult.data.filter_date_field}</strong> · {listResult.data.sort})
            </span>
          ) : null}
        </p>
      </Panel>

      <ListToolbar
        path={path}
        query={q}
        filter={status}
        filterName="status"
        filters={[...STATUSES]}
        placeholder={c.analytics.searchPlaceholder}
        toolbar={toolbar}
        extraFilters={[
          {
            name: "engagement",
            label: c.analytics.engagementFilterLabel,
            value: engagement,
            options: [...ENGAGEMENT],
          },
          {
            name: "created_days",
            label: c.analytics.windowFilterLabel,
            value: String(createdDays),
            options: [...WINDOWS],
          },
          {
            name: "locale",
            label: c.analytics.localeFilterLabel,
            value: langFilter,
            options: [
              { value: "en", label: "EN" },
              { value: "es", label: "ES" },
            ],
          },
          {
            name: "owner",
            label: c.analytics.ownerFilterLabel,
            value: owner,
            options: [
              { value: "individual", label: casesCopy.cases.ownerIndividual },
              { value: "firm", label: casesCopy.cases.ownerFirm },
            ],
          },
        ]}
      />

      <form method="get" action={path} className="admin-filter-row">
        {q ? <input type="hidden" name="q" value={q} /> : null}
        {status ? <input type="hidden" name="status" value={status} /> : null}
        {engagement ? <input type="hidden" name="engagement" value={engagement} /> : null}
        {langFilter ? <input type="hidden" name="locale" value={langFilter} /> : null}
        {owner ? <input type="hidden" name="owner" value={owner} /> : null}
        <input type="hidden" name="created_days" value={String(createdDays)} />
        <label className="field-label">
          <span>{casesCopy.cases.activityFrom}</span>
          <input className="field-input" type="date" name="date_from" defaultValue={dateFrom} />
        </label>
        <label className="field-label">
          <span>{casesCopy.cases.activityTo}</span>
          <input className="field-input" type="date" name="date_to" defaultValue={dateTo} />
        </label>
        <button type="submit" className="btn btn--small">
          {toolbar.submit}
        </button>
      </form>

      <div style={{ marginBottom: "0.75rem", display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
        <Link className="btn btn--small" href={`/${locale}/admin/matters`}>
          {c.analytics.openCasesDirectory}
        </Link>
        <AnalyticsExportButton label={c.analytics.exportCsv} exportingLabel={c.analytics.exportCsvBusy} />
        {listResult.ok && listResult.data.data_refreshed_at ? (
          <span className="timeline-meta">
            {formatCreatedAt(listResult.data.data_refreshed_at, locale)}
          </span>
        ) : null}
      </div>

      <Panel
        title={c.analytics.mattersListPanel}
        action={listResult.ok ? <span className="audit-count">{listTotal}</span> : undefined}
      >
        {!listResult.ok ? (
          <p className="audit-empty">{c.analytics.listLoadFailed}</p>
        ) : matters.length === 0 ? (
          <p className="audit-empty">{q || status || engagement || langFilter || owner ? c.analytics.emptySearch : c.analytics.recentEmpty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{casesCopy.cases.colClient}</th>
                  <th scope="col">{casesCopy.cases.colPlace}</th>
                  <th scope="col">{casesCopy.cases.colPackage}</th>
                  <th scope="col">{casesCopy.cases.colOwnerType}</th>
                  <th scope="col">{casesCopy.cases.colPortalAccount}</th>
                  <th scope="col">{casesCopy.cases.colLawFirm}</th>
                  <th scope="col">{casesCopy.cases.colStatus}</th>
                  <th scope="col">{c.analytics.colProgress}</th>
                  <th scope="col">{c.analytics.colSection}</th>
                  <th scope="col">{c.analytics.colLastActivity}</th>
                  <th scope="col">{c.analytics.colDocStatus}</th>
                  <th scope="col">{c.analytics.colCreated}</th>
                </tr>
              </thead>
              <tbody>
                {matters.map((matter) => (
                  <tr key={matter.id}>
                    <td>
                      <Link className="admin-link" href={`/${locale}/admin/matters/${matter.id}`}>
                        {matter.client_name?.trim() || c.common.client}
                      </Link>
                    </td>
                    <td>{placeName(matter.jurisdiction_code)}</td>
                    <td>{matter.package_name}</td>
                    <td>
                      {matter.owner_kind === "firm"
                        ? casesCopy.cases.ownerFirm
                        : matter.owner_kind === "individual"
                          ? casesCopy.cases.ownerIndividual
                          : c.common.unassigned}
                    </td>
                    <td>{matter.handler_email ?? matter.owner_email ?? c.common.unassigned}</td>
                    <td>{matter.owner_kind === "firm" ? (matter.firm_name ?? c.common.unassigned) : "—"}</td>
                    <td>
                      <StatusPill value={matter.status} locale={locale} />
                    </td>
                    <td>
                      {matter.progress_unavailable
                        ? c.analytics.progressUnavailable
                        : typeof matter.progress_percent === "number"
                          ? `${matter.progress_percent}%`
                          : matter.questionnaire_started
                            ? c.analytics.progressUnavailable
                            : "0%"}
                    </td>
                    <td>{matter.current_section_id ?? c.analytics.progressUnavailable}</td>
                    <td>{formatCreatedAt(matter.last_activity_at, locale)}</td>
                    <td>{matter.document_generation_status ?? c.analytics.progressUnavailable}</td>
                    <td>{formatCreatedAt(matter.created_at, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {listResult.ok ? (
          <Pager
            path={path}
            pages
            keep={{
              q,
              status,
              engagement,
              locale: langFilter,
              owner,
              created_days: String(createdDays),
              date_from: dateFrom,
              date_to: dateTo,
            }}
            offset={listResult.data.offset}
            limit={listResult.data.limit}
            total={listTotal}
            pager={pager}
          />
        ) : null}
      </Panel>

      <div style={analyticsGridStyle}>
        <Panel title={c.analytics.ownerPanel}>
          <AnalyticsBreakdown
            empty={empty}
            items={[
              { key: c.analytics.ownerIndividual, count: owners.individual },
              { key: c.analytics.ownerFirm, count: owners.firm },
              { key: c.analytics.ownerUnassigned, count: owners.unassigned },
            ]}
          />
        </Panel>
        <Panel title={c.analytics.localePanel}>
          <AnalyticsBreakdown empty={c.analytics.localeNone} items={recordToItems(summary.matters_by_locale)} />
        </Panel>
        <Panel title={c.analytics.jurisdictionPanel}>
          <AnalyticsBreakdown empty={empty} items={recordToItemsByCount(summary.matters_by_jurisdiction)} />
        </Panel>
        <Panel title={c.analytics.matterTypePanel}>
          <AnalyticsBreakdown empty={empty} items={recordToItemsByCount(summary.matters_by_type)} />
        </Panel>
        <Panel title={c.analytics.casePackagePanel}>
          <AnalyticsBreakdown empty={empty} items={recordToItemsByCount(summary.matters_by_package)} />
        </Panel>
        <Panel title={c.analytics.staffRolesPanel}>
          <AnalyticsBreakdown empty={empty} items={recordToItems(summary.staff_by_role)} />
        </Panel>
      </div>

      <Panel title={c.analytics.scopePanel}>
        <p className="timeline-meta" style={{ margin: 0 }}>
          {summaryResult.ok ? c.analytics.scopeBody : summaryResult.message}
        </p>
      </Panel>
    </DashboardShell>
  );
}