import { auditFormatTime as formatTime } from "@/modules/m4-locale";
import { AdminActivityDateToolbar } from "@/components/admin/AdminActivityDateToolbar";
import { AnalyticsExportButton } from "@/components/admin/AnalyticsExportButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { RevokeRoleButton, StaffAddButton } from "@/components/admin/StaffRoleForm";
import { mergedRoleLabels, roleLabel, staffRoleOptionsFromCatalog } from "@/components/admin/staffRoles";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminRoleCatalog, loadAdminStaff, loadStaffGrantCandidates } from "@/lib/admin";
import { adminExportFilenames } from "@/lib/adminExportFilenames";
import { adminListChrome } from "@/modules/m4-locale";

export default async function AdminStaffPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; role?: string; date_from?: string; date_to?: string }>;
}) {
  const { locale } = await params;
  const { language, copy: c, toolbar, pager } = adminListChrome(locale);
  const query = await searchParams;
  const q = readQuery(query.q);
  const rawRole = readQuery(query.role, 40);
  const dateFrom = readQuery(query.date_from, 10);
  const dateTo = readQuery(query.date_to, 10);
  const offset = pageOffset(query.offset);
  const [nav, me, catalogResult, candidates] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminRoleCatalog(),
    loadStaffGrantCandidates(),
  ]);
  const roleOptions = catalogResult.ok
    ? staffRoleOptionsFromCatalog(catalogResult.data, language)
    : staffRoleOptionsFromCatalog(null, language);
  const roleLabels = mergedRoleLabels(catalogResult.ok ? catalogResult.data : null, language);
  const role = roleOptions.some((item) => item.value === rawRole) ? rawRole : "";
  const path = `/${locale}/admin/staff`;
  const result = await loadAdminStaff(offset, q, role, dateFrom, dateTo);
  const staffAccounts = candidates.ok ? candidates.data.users : [];
  const canManage = me.ok && me.data.permissions.includes("staff.manage");

  return (
    <DashboardShell title={c.staff.title} subtitle={c.staff.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      <div className="admin-list-filters">
        <ListToolbar
          key={`${q}-${role}`}
          path={path}
          query={q}
          filter={role}
          filterName="role"
          filterLabel={c.toolbar.roleLabel}
          filters={roleOptions}
          placeholder={c.list.searchEmailName}
          toolbar={toolbar}
          liveFilters
          preserveParams={[
            ...(dateFrom ? [{ name: "date_from", value: dateFrom }] : []),
            ...(dateTo ? [{ name: "date_to", value: dateTo }] : []),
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
            ...(role ? [{ name: "role", value: role }] : []),
          ]}
        />
      </div>

      <div className="panel-actions">
        <div className="panel-actions__group">
          <AnalyticsExportButton
            label={c.staff.exportCsv}
            exportingLabel={c.staff.exportCsvBusy}
            failedLabel={c.staff.exportCsvFailed}
            exportPath="/api/admin/staff/export"
            defaultFilename={adminExportFilenames.staffRoles}
          />
        </div>
      </div>

      <Panel
        title={c.staff.activeRolesPanel}
        action={
          <span className="panel-actions">
            {result.ok ? <span className="audit-count">{c.staff.rolesCount(result.data.total)}</span> : null}
            {canManage ? <StaffAddButton locale={locale} users={staffAccounts} roleOptions={roleOptions} /> : null}
          </span>
        }
      >
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : result.data.grants.length === 0 ? (
          <p className="audit-empty">{q || role ? c.staff.emptySearch : c.staff.empty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{c.staff.colPerson}</th>
                  <th scope="col">{c.staff.colRole}</th>
                  <th scope="col">{c.staff.colGranted}</th>
                  <th scope="col">{c.staff.colReason}</th>
                  {canManage ? <th scope="col">{c.staff.colAction}</th> : null}
                </tr>
              </thead>
              <tbody>
                {result.data.grants.map((grant) => (
                  <tr key={grant.grant_id}>
                    <td>
                      <span className="audit-action">{grant.email ?? c.common.noEmail}</span>
                      {grant.display_name ? <span className="admin-sub">{grant.display_name}</span> : null}
                    </td>
                    <td>{roleLabel(grant.role, roleLabels)}</td>
                    <td className="audit-when">{grant.granted_at ? formatTime(grant.granted_at, language) : "—"}</td>
                    <td className="audit-reason">{grant.granted_reason || "—"}</td>
                    {canManage ? (
                      <td>
                        <RevokeRoleButton locale={locale} grantId={grant.grant_id} />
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
            keep={{ q, role, date_from: dateFrom, date_to: dateTo }}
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
