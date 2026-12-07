import { AdminActivityDateToolbar } from "@/components/admin/AdminActivityDateToolbar";
import { AnalyticsExportButton } from "@/components/admin/AnalyticsExportButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { UserAddButton } from "@/components/admin/UserAddButton";
import { UserDetailButton } from "@/components/admin/UserDetailButton";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { staffRoleOptionsFromCatalog } from "@/components/admin/staffRoles";
import {
  accessLabel,
  adminConsoleRole,
  adminNavigation,
  loadAdminFirms,
  loadAdminMe,
  loadAdminRoleCatalog,
  loadAdminUsers,
} from "@/lib/admin";
import { adminListChrome, adminRouteLanguage, adminStatusFilters, adminUserPortalFilters, formatPortalUtcDate } from "@/modules/m4-locale";

const USER_PORTALS = new Set(["client", "firm", "staff"]);

export default async function AdminUsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    offset?: string;
    q?: string;
    status?: string;
    portal?: string;
    date_from?: string;
    date_to?: string;
  }>;
}) {
  const { locale } = await params;
  const { language, copy: c, toolbar, pager } = adminListChrome(locale);
  const STATUSES = adminStatusFilters(language);
  const PORTALS = adminUserPortalFilters(language);
  const query = await searchParams;
  const q = readQuery(query.q);
  const status = STATUSES.some((item) => item.value === readQuery(query.status, 20)) ? readQuery(query.status, 20) : "";
  const portal = USER_PORTALS.has(readQuery(query.portal, 10)) ? readQuery(query.portal, 10) : "";
  const dateFrom = readQuery(query.date_from, 10);
  const dateTo = readQuery(query.date_to, 10);
  const offset = pageOffset(query.offset);
  const [nav, me, result, firmsResult, catalogResult] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminUsers(offset, q, status, portal, "", dateFrom, dateTo),
    loadAdminFirms(0, "", "approved"),
    loadAdminRoleCatalog(),
  ]);
  const roleOptions = staffRoleOptionsFromCatalog(
    catalogResult.ok ? catalogResult.data : null,
    language,
  );
  const canManage = me.ok && me.data.permissions.includes("users.manage_status");
  const canDelete = me.ok && me.data.permissions.includes("users.delete");
  const canCreateEndUser = me.ok && me.data.permissions.includes("users.create_end_user");
  const canCreateStaff = me.ok && me.data.permissions.includes("users.create_staff");
  const canCreate = canCreateEndUser || canCreateStaff;
  const firms = firmsResult.ok ? firmsResult.data.firms.map((firm) => ({ id: firm.id, name: firm.name })) : [];
  const path = `/${locale}/admin/users`;
  const users = result.ok ? result.data.users : [];
  const hasActiveFilters = Boolean(q || status || portal || dateFrom || dateTo);

  return (
    <DashboardShell title={c.users.title} subtitle={c.users.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      <div className="admin-list-filters">
        <ListToolbar
          key={`${q}-${status}-${portal}-${dateFrom}-${dateTo}`}
          path={path}
          query={q}
          filter={status}
          filters={[...STATUSES]}
          placeholder={c.list.searchEmailName}
          toolbar={toolbar}
          liveFilters
          preserveParams={[
            ...(dateFrom ? [{ name: "date_from", value: dateFrom }] : []),
            ...(dateTo ? [{ name: "date_to", value: dateTo }] : []),
          ]}
          extraFilters={[
            {
              name: "portal",
              label: c.users.portalFilterLabel,
              value: portal,
              options: [...PORTALS],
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
            ...(q ? [{ name: "q", value: q }] : []),
            ...(status ? [{ name: "status", value: status }] : []),
            ...(portal ? [{ name: "portal", value: portal }] : []),
          ]}
        />
      </div>

      <div className="panel-actions">
        <div className="panel-actions__group">
          <AnalyticsExportButton
            label={c.users.exportCsv}
            exportingLabel={c.users.exportCsvBusy}
            failedLabel={c.users.exportCsvFailed}
            exportPath="/api/admin/users/export"
            defaultFilename="claro-users.csv"
          />
        </div>
      </div>

      <Panel
        title={c.users.directory}
        action={
          result.ok ? (
            <div className="panel-actions">
              <UserAddButton
                locale={locale}
                canCreate={canCreate}
                canCreateEndUser={canCreateEndUser}
                canCreateStaff={canCreateStaff}
                firms={firms}
                roleOptions={roleOptions}
              />
              <span className="audit-count">{c.users.accounts(result.data.total)}</span>
            </div>
          ) : undefined
        }
      >
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : users.length === 0 ? (
          <p className="audit-empty">{hasActiveFilters ? c.users.emptySearch : c.users.empty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{c.users.colEmail}</th>
                  <th scope="col">{c.users.colName}</th>
                  <th scope="col">{c.users.colPortals}</th>
                  <th scope="col">{c.users.colLawFirm}</th>
                  <th scope="col">{c.users.colFirmClients}</th>
                  <th scope="col">{c.users.colStatus}</th>
                  <th scope="col">{c.users.colLastUpdated}</th>
                  <th scope="col">{c.users.colActions}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="audit-action">{user.email ?? c.common.noEmail}</td>
                    <td>{user.display_name?.trim() || "—"}</td>
                    <td>{accessLabel(user, language)}</td>
                    <td>{user.has_firm ? (user.primary_firm_name ?? c.common.unassigned) : "—"}</td>
                    <td>{user.has_firm ? (user.firm_client_count ?? 0) : "—"}</td>
                    <td>
                      <StatusPill value={user.status} locale={locale} />
                    </td>
                    <td className="audit-when">
                      {user.updated_at ? formatPortalUtcDate(user.updated_at, adminRouteLanguage(locale)) : "—"}
                    </td>
                    <td>
                      <UserDetailButton userId={user.id} canManage={canManage} canDelete={canDelete} locale={locale} />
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
            keep={{ q, status, portal, date_from: dateFrom, date_to: dateTo }}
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