import Link from "next/link";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminConsoleRole,
  adminIsSuperAdmin,
  adminNavigation,
  loadAdminFirms,
  loadAdminMe,
  loadAdminUsers,
} from "@/lib/admin";
import { adminFirmStatusFilters, adminListChrome, adminStatusFilters } from "@/modules/m4-locale";

export default async function AdminFirmsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; status?: string }>;
}) {
  const { locale } = await params;
  const { language: lang, copy: c, toolbar, pager } = adminListChrome(locale);
  const query = await searchParams;
  const q = readQuery(query.q);
  const offset = pageOffset(query.offset);
  const [nav, me] = await Promise.all([adminNavigation(locale), loadAdminMe()]);
  const superAdmin = me.ok && adminIsSuperAdmin(me.data);
  const path = `/${locale}/admin/firms`;

  if (superAdmin) {
    const userStatuses = adminStatusFilters(lang);
    const status = userStatuses.some((item) => item.value === readQuery(query.status, 20))
      ? readQuery(query.status, 20)
      : "";
    const result = await loadAdminUsers(offset, q, status, "firm");

    return (
      <DashboardShell
        title={c.nav.firmUsers}
        subtitle={c.firms.firmUserClientsSubtitle}
        role={adminConsoleRole(me.data, locale)}
        nav={nav}
      >
        <ListToolbar path={path} query={q} filter={status} filters={[...userStatuses]} placeholder={c.list.searchEmailName} toolbar={toolbar} />
        <Panel
          title={c.firms.firmUsersListPanel}
          action={result.ok ? <span className="audit-count">{c.firms.firmUsersCount(result.data.total)}</span> : undefined}
        >
          {!result.ok ? (
            <p className="audit-empty">{result.message}</p>
          ) : result.data.users.length === 0 ? (
            <p className="audit-empty">{q || status ? c.firms.emptyFirmUsersSearch : c.firms.emptyFirmUsers}</p>
          ) : (
            <div className="audit-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">{c.firms.colLawFirmUser}</th>
                    <th scope="col">{c.users.colStatus}</th>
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
                      <td>
                        <StatusPill value={user.status} locale={locale} />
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
            <Pager path={path} pages keep={{ q, status }} offset={result.data.offset} limit={result.data.limit} total={result.data.total} pager={pager} />
          ) : null}
        </Panel>
      </DashboardShell>
    );
  }

  const STATUSES = adminFirmStatusFilters(lang);
  const status = STATUSES.some((item) => item.value === readQuery(query.status, 20)) ? readQuery(query.status, 20) : "";
  const result = await loadAdminFirms(offset, q, status);

  return (
    <DashboardShell title={c.firms.title} subtitle={c.firms.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      <ListToolbar path={path} query={q} filter={status} filters={[...STATUSES]} placeholder={c.list.searchFirm} toolbar={toolbar} />
      <Panel title={c.firms.listPanel} action={result.ok ? <span className="audit-count">{c.firms.firmsCount(result.data.total)}</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : result.data.firms.length === 0 ? (
          <p className="audit-empty">{q || status ? c.firms.emptySearch : c.firms.empty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{c.firms.colFirm}</th>
                  <th scope="col">{c.firms.colMembers}</th>
                  <th scope="col">{c.firms.colStatus}</th>
                </tr>
              </thead>
              <tbody>
                {result.data.firms.map((firm) => (
                  <tr key={firm.id}>
                    <td>
                      <Link className="admin-link" href={`/${locale}/admin/firms/${firm.id}`}>
                        {firm.name}
                      </Link>
                    </td>
                    <td>{c.common.membersActive(firm.member_count)}</td>
                    <td>
                      <StatusPill value={firm.status} locale={locale} />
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