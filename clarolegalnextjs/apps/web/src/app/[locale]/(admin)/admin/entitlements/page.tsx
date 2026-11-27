import Link from "next/link";
import { EntitlementAdjust } from "@/components/admin/EntitlementAdjust";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminEntitlements, loadAdminMe } from "@/lib/admin";
import { adminListChrome, adminRouteLanguage, formatPortalUtcDate } from "@/modules/m4-locale";

function expiryLabel(value: string | null, locale: string, noExpiry: string) {
  if (!value) return noExpiry;
  return formatPortalUtcDate(value, adminRouteLanguage(locale));
}

function entitlementsPath(base: string, tab: "active" | "revoked", q: string) {
  const params = new URLSearchParams();
  params.set("status", tab);
  if (q) params.set("q", q);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

function audienceLabel(audience: string | null | undefined, c: ReturnType<typeof adminListChrome>["copy"]) {
  if (audience === "firm") return c.entitlements.audienceFirm;
  if (audience === "individual") return c.entitlements.audienceIndividual;
  return c.common.unassigned;
}

function portalAccount(item: { email?: string | null; grantee_email?: string | null }, unassigned: string) {
  const linked = item.email?.trim();
  if (linked) return linked;
  const pending = item.grantee_email?.trim();
  if (pending) return pending;
  return unassigned;
}

export default async function AdminEntitlementsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; status?: string }>;
}) {
  const { locale } = await params;
  const { copy: c, toolbar, pager } = adminListChrome(locale);
  const query = await searchParams;
  const q = readQuery(query.q);
  const statusRaw = readQuery(query.status, 20);
  const tab: "active" | "revoked" = statusRaw === "revoked" ? "revoked" : "active";
  const offset = pageOffset(query.offset);
  const [nav, me, result] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminEntitlements(offset, q, tab),
  ]);
  const canAdjust = me.ok && me.data.permissions.includes("entitlements.adjust");
  const path = `/${locale}/admin/entitlements`;

  return (
    <DashboardShell title={c.entitlements.title} subtitle={c.entitlements.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      <div className="audit-toolbar" style={{ marginBottom: "0.75rem", gap: "0.5rem", display: "flex" }}>
        <Link
          className={tab === "active" ? "btn btn--primary btn--small" : "btn btn--small"}
          href={entitlementsPath(path, "active", q)}
          aria-current={tab === "active" ? "page" : undefined}
        >
          {c.entitlements.tabActive}
        </Link>
        <Link
          className={tab === "revoked" ? "btn btn--primary btn--small" : "btn btn--small"}
          href={entitlementsPath(path, "revoked", q)}
          aria-current={tab === "revoked" ? "page" : undefined}
        >
          {c.entitlements.tabRemoved}
        </Link>
      </div>
      <ListToolbar
        path={path}
        query={q}
        placeholder={c.entitlements.searchPlaceholder}
        toolbar={toolbar}
        preserveParams={[{ name: "status", value: tab }]}
      />
      <Panel
        title={c.entitlements.panelTitle}
        action={result.ok ? <span className="audit-count">{c.entitlements.recordsCount(result.data.total)}</span> : undefined}
      >
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : (
          <>
            <p className="audit-intro">{result.data.precedence}</p>
            {result.data.entitlements.length === 0 ? (
              <p className="audit-empty">
                {q
                  ? c.entitlements.emptySearch
                  : tab === "revoked"
                    ? c.entitlements.emptyRemoved
                    : c.entitlements.emptyActive}
              </p>
            ) : (
              <div className="audit-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">{c.entitlements.colPackage}</th>
                      <th scope="col">{c.entitlements.colAudience}</th>
                      <th scope="col">{c.entitlements.colPortalAccount}</th>
                      <th scope="col">{c.entitlements.colLawFirm}</th>
                      <th scope="col">{c.entitlements.colClientCase}</th>
                      <th scope="col">{c.entitlements.colStatus}</th>
                      <th scope="col">{c.entitlements.colExpires}</th>
                      {canAdjust ? <th scope="col">{c.entitlements.colAction}</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {result.data.entitlements.map((item) => {
                      const account = portalAccount(item, c.entitlements.unassigned);
                      const isFirm = item.package_audience === "firm" || Boolean(item.firm_id);
                      return (
                        <tr key={item.entitlement_id}>
                          <td className="audit-action">{item.package_name}</td>
                          <td>{audienceLabel(item.package_audience, c)}</td>
                          <td>
                            <span className="audit-action">{account}</span>
                            {!item.email && item.grantee_email ? (
                              <span className="admin-sub">{c.entitlements.pendingPortalAccount}</span>
                            ) : null}
                          </td>
                          <td>{isFirm ? (item.firm_name ?? c.common.unassigned) : "—"}</td>
                          <td>
                            {item.matter_id && item.client_name ? (
                              <Link className="admin-link" href={`/${locale}/admin/matters/${item.matter_id}`}>
                                {item.client_name}
                              </Link>
                            ) : item.client_name ? (
                              item.client_name
                            ) : (
                              "—"
                            )}
                          </td>
                          <td>
                            <StatusPill value={item.status} locale={locale} />
                          </td>
                          <td>{expiryLabel(item.expires_at, locale, c.entitlements.noExpiry)}</td>
                          {canAdjust ? (
                            <td>
                              <EntitlementAdjust entitlementId={item.entitlement_id} revision={item.revision} locale={locale} />
                            </td>
                          ) : null}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <Pager path={path} pages keep={{ q, status: tab }} offset={result.data.offset} limit={result.data.limit} total={result.data.total} pager={pager} />
          </>
        )}
      </Panel>
    </DashboardShell>
  );
}