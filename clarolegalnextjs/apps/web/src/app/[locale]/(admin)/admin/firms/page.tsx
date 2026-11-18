import Link from "next/link";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminFirms, loadAdminMe } from "@/lib/admin";

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "suspended", label: "Suspended" },
];

export default async function AdminFirmsPage({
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
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAdminFirms(offset, q, status)]);
  const path = `/${locale}/admin/firms`;

  return (
    <DashboardShell title="Firms" subtitle="Suspending a firm blocks firm access only." role={adminConsoleRole(me.ok ? me.data : null)} nav={nav}>
      <ListToolbar path={path} query={q} filter={status} filters={STATUSES} placeholder="Firm name" />
      <Panel title="Firms" action={result.ok ? <span className="audit-count">{result.data.total} firms</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : result.data.firms.length === 0 ? (
          <p className="audit-empty">{q || status ? "No firms match this search." : "No firms yet."}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Firm</th>
                  <th scope="col">Members</th>
                  <th scope="col">Status</th>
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
                    <td>{firm.member_count} active</td>
                    <td>
                      <StatusPill value={firm.status} />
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
