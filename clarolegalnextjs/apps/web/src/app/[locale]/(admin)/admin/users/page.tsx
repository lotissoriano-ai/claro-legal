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

const STATUSES = [
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
  { value: "closed", label: "Closed" },
];

export default async function AdminUsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; status?: string }>;
}) {
  const { locale } = await params;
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
    <DashboardShell title="Users" subtitle="Who can open each portal. Passwords stay in PropelAuth." role={adminConsoleRole(me.ok ? me.data : null)} nav={nav}>
      <ListToolbar path={path} query={q} filter={status} filters={STATUSES} placeholder="Email or name" />
      <Panel
        title="Directory"
        action={
          result.ok ? (
            <div className="panel-actions">
              <UserAddButton
                canCreate={canCreate}
                canCreateEndUser={canCreateEndUser}
                canCreateStaff={canCreateStaff}
                firms={firms}
                roleOptions={roleOptions}
              />
              <span className="audit-count">{result.data.total} accounts</span>
            </div>
          ) : undefined
        }
      >
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : users.length === 0 ? (
          <p className="audit-empty">{q || status ? "No accounts match this search." : "No accounts yet."}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Person</th>
                  <th scope="col">Portals</th>
                  <th scope="col">Status</th>
                  <th scope="col">Account</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <span className="audit-action">{user.email ?? "No email"}</span>
                      {user.display_name ? <span className="admin-sub">{user.display_name}</span> : null}
                    </td>
                    <td>{accessLabel(user)}</td>
                    <td>
                      <StatusPill value={user.status} />
                    </td>
                    <td>
                      {isSuperAdminPortalUser(user) ? (
                        <span className="timeline-meta" aria-hidden>
                          —
                        </span>
                      ) : (
                        <UserDetailButton userId={user.id} canManage={canManage} canDelete={canDelete} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {result.ok ? (
          <Pager path={path} pages keep={{ q, status }} offset={result.data.offset} limit={result.data.limit} total={result.data.total} />
        ) : null}
      </Panel>
    </DashboardShell>
  );
}
