import Link from "next/link";
import { AdminActivityDateToolbar } from "@/components/admin/AdminActivityDateToolbar";
import { AnalyticsExportButton } from "@/components/admin/AnalyticsExportButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminConsoleRole,
  adminNavigation,
  loadAdminFirms,
  loadAdminMe,
  loadAdminUsers,
} from "@/lib/admin";
import { adminExportFilenames } from "@/lib/adminExportFilenames";
import { adminListChrome, adminRouteLanguage, adminStatusFilters, formatPortalUtcDate } from "@/modules/m4-locale";

/** Law firm portal accounts and their client caseload — same view for SuperAdmin and AdminStaff. */
export default async function AdminFirmsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    offset?: string;
    q?: string;
    status?: string;
    firm_id?: string;
    date_from?: string;
    date_to?: string;
  }>;
}) {
  const { locale } = await params;
  const { language: lang, copy: c, toolbar, pager } = adminListChrome(locale);
  const query = await searchParams;
  const q = readQuery(query.q);
  const dateFrom = readQuery(query.date_from, 10);
  const dateTo = readQuery(query.date_to, 10);
  const offset = pageOffset(query.offset);
  const userStatuses = adminStatusFilters(lang);
  const status = userStatuses.some((item) => item.value === readQuery(query.status, 20))
    ? readQuery(query.status, 20)
    : "";
  const firmIdRaw = readQuery(query.firm_id, 36);
  const [nav, me, firmsResult] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminFirms(0, "", "approved", 200),
  ]);
  const approvedFirms = firmsResult.ok ? firmsResult.data.firms : [];
  const firmId = approvedFirms.some((firm) => firm.id === firmIdRaw) ? firmIdRaw : "";
  const path = `/${locale}/admin/firms`;
  const result = await loadAdminUsers(offset, q, status, "firm", firmId, dateFrom, dateTo);
  const hasActiveFilters = Boolean(q || status || firmId || dateFrom || dateTo);
  const firmOptions = approvedFirms.map((firm) => ({ value: firm.id, label: firm.name }));

  return (
    <DashboardShell
      title={c.nav.firmUsers}
      subtitle={c.firms.firmUserClientsSubtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <div className="admin-list-filters">
        <ListToolbar
          key={`${q}-${status}-${firmId}-${dateFrom}-${dateTo}`}
          path={path}
          query={q}
          filter={status}
          filters={[...userStatuses]}
          placeholder={c.list.searchEmailName}
          toolbar={toolbar}
          liveFilters
          preserveParams={[
            { name: "portal", value: "firm" },
            ...(dateFrom ? [{ name: "date_from", value: dateFrom }] : []),
            ...(dateTo ? [{ name: "date_to", value: dateTo }] : []),
          ]}
          extraFilters={[
            {
              name: "firm_id",
              label: c.firms.firmFilterLabel,
              value: firmId,
              options: firmOptions,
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
          hiddenFields={[
            { name: "portal", value: "firm" },
            ...(q ? [{ name: "q", value: q }] : []),
            ...(status ? [{ name: "status", value: status }] : []),
            ...(firmId ? [{ name: "firm_id", value: firmId }] : []),
          ]}
        />
      </div>

      <div className="panel-actions">
        <div className="panel-actions__group">
          <AnalyticsExportButton
            label={c.firms.exportCsv}
            exportingLabel={c.firms.exportCsvBusy}
            failedLabel={c.firms.exportCsvFailed}
            exportPath="/api/admin/users/export"
            defaultFilename={adminExportFilenames.lawFirmUsers}
            fixedParams={{ portal: "firm" }}
          />
        </div>
      </div>

      <Panel
        title={c.firms.firmUsersListPanel}
        action={result.ok ? <span className="audit-count">{c.firms.firmUsersCount(result.data.total)}</span> : undefined}
      >
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : result.data.users.length === 0 ? (
          <p className="audit-empty">{hasActiveFilters ? c.firms.emptyFirmUsersSearch : c.firms.emptyFirmUsers}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{c.firms.colLawFirmUser}</th>
                  <th scope="col">{c.firms.colOrganization}</th>
                  <th scope="col">{c.users.colStatus}</th>
                  <th scope="col">{c.firms.colCreated}</th>
                  <th scope="col">{c.firms.colClients}</th>
                  <th scope="col">{c.firms.colDetail}</th>
                </tr>
              </thead>
              <tbody>
                {result.data.users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <span className="audit-action">{user.email ?? c.common.noEmail}</span>
                      {user.display_name ? <span className="admin-sub">{user.display_name}</span> : null}
                    </td>
                    <td>{user.primary_firm_name?.trim() || "—"}</td>
                    <td>
                      <StatusPill value={user.status} locale={locale} />
                    </td>
                    <td className="audit-when">
                      {user.created_at ? formatPortalUtcDate(user.created_at, adminRouteLanguage(locale)) : "—"}
                    </td>
                    <td>{user.firm_client_count ?? 0}</td>
                    <td>
                      <Link className="btn btn--small" href={`/${locale}/admin/firms/users/${user.id}`}>
                        {c.firms.viewClientsDetail}
                      </Link>
                    </td>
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
            keep={{ q, status, firm_id: firmId, portal: "firm", date_from: dateFrom, date_to: dateTo }}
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