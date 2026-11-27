import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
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
  isSuperAdminPortalUser,
  loadAdminFirms,
  loadAdminMe,
  loadAdminRoleCatalog,
  loadAdminUsers,
} from "@/lib/admin";
import { adminListChrome, adminStatusFilters } from "@/modules/m4-locale";

export default async function AdminUsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; status?: string }>;
}) {
  const { locale } = await params;
  const { language, copy: c, toolbar, pager } = adminListChrome(locale);
  const STATUSES = adminStatusFilters(language);
  const query = await searchParams;
  const q = readQuery(query.q);
  const status = STATUSES.some((item) => item.value === readQuery(query.status, 20)) ? readQuery(query.status, 20) : "";
  const offset = pageOffset(query.offset);
  const [nav, me, result, firmsResult, catalogResult] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminUsers(offset, q, status),
    loadAdminFirms(0, "", "approved"),
    loadAdminRoleCatalog(),
  ]);
  const roleOptions = catalogResult.ok ? staffRoleOptionsFromCatalog(catalogResult.data) : staffRoleOptionsFromCatalog(null);
  const canManage = me.ok && me.data.permissions.includes("users.manage_status");
  const canDelete = me.ok && me.data.permissions.includes("users.delete");
  const canCreateEndUser = me.ok && me.data.permissions.includes("users.create_end_user");
  const canCreateStaff = me.ok && me.data.permissions.includes("users.create_staff");
  const canCreate = canCreateEndUser || canCreateStaff;
  const firms = firmsResult.ok ? firmsResult.data.firms.map((firm) => ({ id: firm.id, name: firm.name })) : [];
  const path = `/${locale}/admin/users`;
  const users = result.ok ? result.data.users : [];

  return (
    <DashboardShell title={c.users.title} subtitle={c.users.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      <ListToolbar path={path} query={q} filter={status} filters={[...STATUSES]} placeholder={c.list.searchEmailName} toolbar={toolbar} />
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
          <p className="audit-empty">{q || status ? c.users.emptySearch : c.users.empty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{c.users.colPerson}</th>
                  <th scope="col">{c.users.colPortals}</th>
                  <th scope="col">{c.users.colStatus}</th>
                  <th scope="col">{c.users.colAccount}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <span className="audit-action">{user.email ?? c.common.noEmail}</span>
                      {user.display_name ? <span className="admin-sub">{user.display_name}</span> : null}
                    </td>
                    <td>{accessLabel(user)}</td>
                    <td>
                      <StatusPill value={user.status} locale={locale} />
                    </td>
                    <td>
                      {isSuperAdminPortalUser(user) ? (
                        <span className="timeline-meta" aria-hidden>
                          —
                        </span>
                      ) : (
                        <UserDetailButton userId={user.id} canManage={canManage} canDelete={canDelete} locale={locale} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {result.ok ? (
          <Pager path={path} pages keep={{ q, status }} offset={result.data.offset} limit={result.data.limit} total={result.data.total} pager={pager} />
        ) : null}
      </Panel>
    </DashboardShell>
  );
}
