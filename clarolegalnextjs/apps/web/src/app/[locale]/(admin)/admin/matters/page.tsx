import Link from "next/link";
import { ActivateQuestionnaire } from "@/components/admin/ActivateQuestionnaire";
import { AnalyticsExportButton } from "@/components/admin/AnalyticsExportButton";
import { AdminActivityDateToolbar } from "@/components/admin/AdminActivityDateToolbar";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminConsoleRole,
  adminNavigation,
  loadAdminMatters,
  loadAdminMattersByQuestionnaireTab,
  loadAdminMe,
  loadQuestionnaires,
  type AdminMatterListQuery,
} from "@/lib/admin";
import { adminExportFilenames } from "@/lib/adminExportFilenames";
import { placeName } from "@/lib/matters";
import {
  adminCopyForRoute,
  adminAnalyticsCreatedWindows,
  adminAnalyticsEngagementFilters,
  adminListChrome,
  adminMatterStatusFilters,
} from "@/modules/m4-locale";

function readCreatedDays(value: string | undefined): number {
  const parsed = Number(value ?? "30");
  if (!Number.isFinite(parsed)) return 30;
  if (parsed <= 0) return 0;
  return Math.min(365, Math.max(0, Math.trunc(parsed)));
}

function formatCreatedAt(value: string | null | undefined, locale: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === "es" ? "es" : "en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function mattersHref(
  base: string,
  parts: {
    qnaire?: "activated" | "pending";
    q?: string;
    status?: string;
    engagement?: string;
    locale?: string;
    owner?: string;
    created_days?: string;
    date_from?: string;
    date_to?: string;
    full?: string;
  },
) {
  const params = new URLSearchParams();
  if (parts.qnaire) params.set("qnaire", parts.qnaire);
  if (parts.q) params.set("q", parts.q);
  if (parts.status) params.set("status", parts.status);
  if (parts.engagement) params.set("engagement", parts.engagement);
  if (parts.locale) params.set("locale", parts.locale);
  if (parts.owner) params.set("owner", parts.owner);
  if (parts.created_days !== undefined) params.set("created_days", parts.created_days);
  if (parts.date_from) params.set("date_from", parts.date_from);
  if (parts.date_to) params.set("date_to", parts.date_to);
  if (parts.full) params.set("full", parts.full);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export default async function AdminMattersPage({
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
    qnaire?: string;
    full?: string;
  }>;
}) {
  const { locale } = await params;
  const { language: lang, copy: c, toolbar, pager } = adminListChrome(locale);
  const analyticsCopy = adminCopyForRoute(locale).analytics;
  const STATUSES = adminMatterStatusFilters(lang);
  const ENGAGEMENT = adminAnalyticsEngagementFilters(lang);
  const WINDOWS = adminAnalyticsCreatedWindows(lang);
  const query = await searchParams;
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
  const showFull = query.full === "1";
  const offset = pageOffset(query.offset);
  const path = `/${locale}/admin/matters`;

  const [nav, me, questionnaires] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadQuestionnaires()]);
  const canActivate = me.ok && me.data.permissions.includes("questionnaire.publish");
  const published = questionnaires.ok
    ? questionnaires.data.questionnaires.flatMap((questionnaire) =>
        (questionnaire.versions ?? [])
          .filter((version) => version.status === "published")
          .map((version) => ({ ...version, synthetic: questionnaire.synthetic })),
      )[0]
    : undefined;
  const useQuestionnaireTabs = Boolean(canActivate && published);
  const qnaireTab: "activated" | "pending" = query.qnaire === "activated" ? "activated" : "pending";

  const listQuery: AdminMatterListQuery = {
    offset,
    q,
    status,
    engagement,
    locale: langFilter,
    owner,
    createdDays,
    dateFrom,
    dateTo,
    full: showFull,
  };

  const loaded = useQuestionnaireTabs
    ? await loadAdminMattersByQuestionnaireTab(offset, listQuery, qnaireTab)
    : null;
  const plain = loaded ? null : await loadAdminMatters(listQuery);
  const result = loaded
    ? loaded.ok
      ? { ok: true as const, data: loaded.data }
      : { ok: false as const, message: loaded.message }
    : plain!;
  const bindings = loaded?.ok ? loaded.bindings : null;
  const matters = result.ok ? result.data.matters : [];

  const filterBase = {
    qnaire: useQuestionnaireTabs ? qnaireTab : undefined,
    q,
    status,
    engagement,
    locale: langFilter,
    owner,
    created_days: String(createdDays),
    date_from: dateFrom,
    date_to: dateTo,
    full: showFull ? "1" : undefined,
  };

  const preserveParams = [
    ...(useQuestionnaireTabs ? [{ name: "qnaire", value: qnaireTab }] : []),
    ...(status ? [{ name: "status", value: status }] : []),
    ...(engagement ? [{ name: "engagement", value: engagement }] : []),
    ...(langFilter ? [{ name: "locale", value: langFilter }] : []),
    ...(owner ? [{ name: "owner", value: owner }] : []),
    { name: "created_days", value: String(createdDays) },
    ...(dateFrom ? [{ name: "date_from", value: dateFrom }] : []),
    ...(dateTo ? [{ name: "date_to", value: dateTo }] : []),
    ...(showFull ? [{ name: "full", value: "1" }] : []),
  ];

  const hasActiveFilters = Boolean(
    q || status || engagement || langFilter || owner || dateFrom || dateTo || createdDays !== 30,
  );
  const activityDateFilter = Boolean(dateFrom || dateTo);
  const filterDateField = result.ok ? result.data.filter_date_field ?? "created_at" : "created_at";
  const filterDateHeader =
    filterDateField === "updated_at" ? c.cases.colLastUpdated : analyticsCopy.colCreated;
  const matterFilterDate = (matter: (typeof matters)[number]) =>
    filterDateField === "updated_at" ? matter.updated_at : matter.created_at;

  return (
    <DashboardShell title={c.cases.title} subtitle={c.cases.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      {useQuestionnaireTabs ? (
        <div className="audit-toolbar" role="tablist" aria-label={c.cases.listPanel}>
          <Link
            className={qnaireTab === "pending" ? "btn btn--small" : "btn btn--small btn--tab"}
            href={mattersHref(path, { ...filterBase, qnaire: "pending" })}
            aria-current={qnaireTab === "pending" ? "page" : undefined}
          >
            {c.cases.tabQuestionnaireNotActivated}
          </Link>
          <Link
            className={qnaireTab === "activated" ? "btn btn--small" : "btn btn--small btn--tab"}
            href={mattersHref(path, { ...filterBase, qnaire: "activated" })}
            aria-current={qnaireTab === "activated" ? "page" : undefined}
          >
            {c.cases.tabQuestionnaireActivated}
          </Link>
        </div>
      ) : null}
      <div className="admin-list-filters">
        <ListToolbar
          key={`${q}-${status}-${engagement}-${createdDays}-${langFilter}-${owner}-${qnaireTab}`}
          path={path}
          query={q}
          filter={status}
          filters={[...STATUSES]}
          placeholder={c.cases.searchPlaceholderWide}
          toolbar={toolbar}
          preserveParams={preserveParams}
          liveFilters
          extraFilters={[
            {
              name: "engagement",
              label: analyticsCopy.engagementFilterLabel,
              value: engagement,
              options: [...ENGAGEMENT],
            },
            {
              name: "created_days",
              label: analyticsCopy.windowFilterLabel,
              value: String(createdDays),
              options: [...WINDOWS],
            },
            {
              name: "locale",
              label: analyticsCopy.localeFilterLabel,
              value: langFilter,
              options: [
                { value: "en", label: "EN" },
                { value: "es", label: "ES" },
              ],
            },
            {
              name: "owner",
              label: c.cases.ownerFilterLabel,
              value: owner,
              options: [
                { value: "individual", label: c.cases.ownerIndividual },
                { value: "firm", label: c.cases.ownerFirm },
              ],
            },
          ]}
        />

        <AdminActivityDateToolbar
          path={path}
          dateFrom={dateFrom}
          dateTo={dateTo}
          activityFromLabel={c.cases.activityFrom}
          activityToLabel={c.cases.activityTo}
          submitLabel={toolbar.submit}
          hiddenFields={preserveParams}
        />
      </div>

      <div className="panel-actions">
        {hasActiveFilters ? (
          <Link className="audit-clear" href={useQuestionnaireTabs ? mattersHref(path, { qnaire: qnaireTab }) : path}>
            {toolbar.clear}
          </Link>
        ) : null}
        <div className="panel-actions__group">
          <AnalyticsExportButton
            label={c.cases.exportCsv}
            exportingLabel={c.cases.exportCsvBusy}
            failedLabel={c.cases.exportCsvFailed}
            exportPath="/api/admin/matters/export"
            defaultFilename={adminExportFilenames.cases}
          />
          <Link
            className="btn btn--small"
            href={mattersHref(path, {
              ...filterBase,
              full: showFull ? undefined : "1",
            })}
          >
            {showFull ? c.cases.fullDataHide : c.cases.fullDataShow}
          </Link>
        </div>
      </div>

      {showFull && result.ok && result.data.data_refreshed_at ? (
        <p className="audit-meta">
          {c.cases.dataRefreshedLine(formatCreatedAt(result.data.data_refreshed_at, locale))}
          {result.data.progress_available === false ? (
            <> {c.cases.progressSourceUnavailable}</>
          ) : null}
        </p>
      ) : null}

      <Panel title={c.cases.listPanel} action={result.ok ? <span className="audit-count">{c.cases.casesCount(result.data.total)}</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : matters.length === 0 ? (
          <p className="audit-empty">
            {hasActiveFilters
              ? c.cases.emptySearch
              : useQuestionnaireTabs && qnaireTab === "activated"
                ? c.cases.emptyQuestionnaireActivated
                : useQuestionnaireTabs && qnaireTab === "pending"
                  ? c.cases.emptyQuestionnaireNotActivated
                  : c.cases.empty}
          </p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{c.cases.colClient}</th>
                  <th scope="col">{c.cases.colPlace}</th>
                  <th scope="col">{c.cases.colPackage}</th>
                  <th scope="col">{c.cases.colOwnerType}</th>
                  <th scope="col">{c.cases.colPortalAccount}</th>
                  <th scope="col">{c.cases.colLawFirm}</th>
                  <th scope="col">{c.cases.colStatus}</th>
                  {activityDateFilter && !showFull ? <th scope="col">{filterDateHeader}</th> : null}
                  {showFull ? (
                    <>
                      <th scope="col">{analyticsCopy.colProgress}</th>
                      <th scope="col">{analyticsCopy.colSection}</th>
                      <th scope="col">{analyticsCopy.colLastActivity}</th>
                      <th scope="col">{analyticsCopy.colDocStatus}</th>
                      <th scope="col">{analyticsCopy.colCreated}</th>
                      {activityDateFilter && filterDateField === "updated_at" ? (
                        <th scope="col">{c.cases.colLastUpdated}</th>
                      ) : null}
                    </>
                  ) : null}
                  {canActivate && published ? <th scope="col">{c.cases.colQuestionnaire}</th> : null}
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
                        ? c.cases.ownerFirm
                        : matter.owner_kind === "individual"
                          ? c.cases.ownerIndividual
                          : c.common.unassigned}
                    </td>
                    <td>{matter.handler_email ?? matter.owner_email ?? c.common.unassigned}</td>
                    <td>{matter.owner_kind === "firm" ? (matter.firm_name ?? c.common.unassigned) : "—"}</td>
                    <td>
                      <StatusPill value={matter.status} locale={locale} />
                    </td>
                    {activityDateFilter && !showFull ? (
                      <td className="audit-when">{formatCreatedAt(matterFilterDate(matter), locale)}</td>
                    ) : null}
                    {showFull ? (
                      <>
                        <td>
                          {matter.progress_unavailable
                            ? analyticsCopy.progressUnavailable
                            : typeof matter.progress_percent === "number"
                              ? `${matter.progress_percent}%`
                              : matter.questionnaire_started
                                ? analyticsCopy.progressUnavailable
                                : "0%"}
                        </td>
                        <td>{matter.current_section_id ?? analyticsCopy.progressUnavailable}</td>
                        <td>{formatCreatedAt(matter.last_activity_at, locale)}</td>
                        <td>{matter.document_generation_status ?? analyticsCopy.progressUnavailable}</td>
                        <td>{formatCreatedAt(matter.created_at, locale)}</td>
                        {activityDateFilter && filterDateField === "updated_at" ? (
                          <td className="audit-when">{formatCreatedAt(matter.updated_at, locale)}</td>
                        ) : null}
                      </>
                    ) : null}
                    {canActivate && published ? (
                      <td>
                        <ActivateQuestionnaire
                          matterId={matter.id}
                          clientName={matter.client_name?.trim() || c.common.thisCase}
                          versionId={published.version_id}
                          versionNumber={published.version}
                          synthetic={published.synthetic}
                          binding={bindings?.get(matter.id) ?? undefined}
                          locale={locale}
                        />
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {result.ok ? (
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
              full: showFull ? "1" : "",
              ...(useQuestionnaireTabs ? { qnaire: qnaireTab } : {}),
            }}
            offset={result.data.offset}
            limit={result.data.limit}
            total={result.data.total}
            pager={pager}
          />
        ) : null}
      </Panel>
    </DashboardShell>
  );
}