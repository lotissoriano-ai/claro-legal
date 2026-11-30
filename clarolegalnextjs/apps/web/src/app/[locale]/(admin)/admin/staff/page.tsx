import { auditFormatTime as formatTime } from "@/modules/m4-locale";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { RevokeRoleButton, StaffAddButton } from "@/components/admin/StaffRoleForm";
import { roleLabel, roleLabelsFromCatalog, staffRoleOptionsFromCatalog } from "@/components/admin/staffRoles";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadAdminRoleCatalog, loadAdminStaff, loadStaffGrantCandidates } from "@/lib/admin";
import { adminListChrome } from "@/modules/m4-locale";

export default async function AdminStaffPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; role?: string }>;
}) {
  const { locale } = await params;
  const { language, copy: c, toolbar, pager } = adminListChrome(locale);
  const query = await searchParams;
  const q = readQuery(query.q);
  const rawRole = readQuery(query.role, 40);
  const offset = pageOffset(query.offset);
  const [nav, me, catalogResult, candidates] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminRoleCatalog(),
    loadStaffGrantCandidates(),
  ]);
  const roleOptions = catalogResult.ok ? staffRoleOptionsFromCatalog(catalogResult.data) : staffRoleOptionsFromCatalog(null);
  const roleLabels = catalogResult.ok ? roleLabelsFromCatalog(catalogResult.data) : undefined;
  const role = roleOptions.some((item) => item.value === rawRole) ? rawRole : "";
  const result = await loadAdminStaff(offset, q, role);
  const staffAccounts = candidates.ok ? candidates.data.users : [];
  const canManage = me.ok && me.data.permissions.includes("staff.manage");
  const path = `/${locale}/admin/staff`;

  return (
    <DashboardShell title={c.staff.title} subtitle={c.staff.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      <ListToolbar
        path={path}
        query={q}
        filter={role}
        filterName="role"
        filterLabel={c.toolbar.roleLabel}
        filters={roleOptions}
        placeholder={c.list.searchEmailName}
        toolbar={toolbar}
      />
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
          <Pager path={path} pages keep={{ q, role }} offset={result.data.offset} limit={result.data.limit} total={result.data.total} pager={pager} />
        ) : null}
      </Panel>
    </DashboardShell>
  );
}
