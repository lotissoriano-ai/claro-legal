import { EntitlementAdjust } from "@/components/admin/EntitlementAdjust";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminEntitlements, loadAdminMe } from "@/lib/admin";

const STATUSES = [
  { value: "active", label: "Active" },
  { value: "revoked", label: "Revoked" },
];

function expiryLabel(value: string | null) {
  if (!value) return "No expiry";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

export default async function AdminEntitlementsPage({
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
  const [nav, me, result] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminEntitlements(offset, q, status),
  ]);
  const canAdjust = me.ok && me.data.permissions.includes("entitlements.adjust");
  const path = `/${locale}/admin/entitlements`;

  return (
    <DashboardShell title="Entitlements" subtitle="Application access. Purchases are managed in WooCommerce." role={adminConsoleRole(me.ok ? me.data : null)} nav={nav}>
      <ListToolbar path={path} query={q} filter={status} filters={STATUSES} placeholder="Package, person, or firm" />
      <Panel title="Access records" action={result.ok ? <span className="audit-count">{result.data.total} records</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : (
          <>
            <p className="audit-intro">{result.data.precedence}</p>
            {result.data.entitlements.length === 0 ? (
              <p className="audit-empty">{q || status ? "No records match this search." : "No access records yet."}</p>
            ) : (
              <div className="audit-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Package</th>
                      <th scope="col">Holder</th>
                      <th scope="col">Status</th>
                      <th scope="col">Expires</th>
                      {canAdjust ? <th scope="col">Action</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {result.data.entitlements.map((item) => (
                      <tr key={item.entitlement_id}>
                        <td className="audit-action">{item.package_name}</td>
                        <td>{item.email ?? item.firm_name ?? "Unassigned"}</td>
                        <td>
                          <StatusPill value={item.status} />
                        </td>
                        <td>{expiryLabel(item.expires_at)}</td>
                        {canAdjust ? (
                          <td>
                            <EntitlementAdjust entitlementId={item.entitlement_id} revision={item.revision} />
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pager path={path} pages keep={{ q, status }} offset={result.data.offset} limit={result.data.limit} total={result.data.total} />
          </>
        )}
      </Panel>
    </DashboardShell>
  );
}
