import Link from "next/link";
import { AdminActivityDateToolbar } from "@/components/admin/AdminActivityDateToolbar";
import { AnalyticsExportButton } from "@/components/admin/AnalyticsExportButton";
import { EntitlementAdjust } from "@/components/admin/EntitlementAdjust";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminEntitlements, loadAdminMe } from "@/lib/admin";
import { adminExportFilenames } from "@/lib/adminExportFilenames";
import {
  adminEntitlementAudienceFilters,
  adminListChrome,
  adminRouteLanguage,
  formatPortalUtcDate,
} from "@/modules/m4-locale";

function entitlementsPath(
  base: string,
  tab: "active" | "revoked",
  q: string,
  audience: string,
  dateFrom: string,
  dateTo: string,
) {
  const params = new URLSearchParams();
  params.set("status", tab);
  if (q) params.set("q", q);
  if (audience) params.set("audience", audience);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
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
  searchParams: Promise<{
    offset?: string;
    q?: string;
    status?: string;
    audience?: string;
    date_from?: string;
    date_to?: string;
  }>;
}) {
  const { locale } = await params;
  const { language, copy: c, toolbar, pager } = adminListChrome(locale);
  const AUDIENCES = adminEntitlementAudienceFilters(language);
  const query = await searchParams;
  const q = readQuery(query.q);
  const statusRaw = readQuery(query.status, 20);
  const tab: "active" | "revoked" = statusRaw === "revoked" ? "revoked" : "active";
  const audience = AUDIENCES.some((item) => item.value === readQuery(query.audience, 20))
    ? readQuery(query.audience, 20)
    : "";
  const dateFrom = readQuery(query.date_from, 10);
  const dateTo = readQuery(query.date_to, 10);
  const offset = pageOffset(query.offset);
  const [nav, me, result] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminEntitlements(offset, q, tab, audience, dateFrom, dateTo),
  ]);
  const hasActiveFilters = Boolean(q || audience || dateFrom || dateTo);
  const canAdjust = me.ok && me.data.permissions.includes("entitlements.adjust");
  const path = `/${locale}/admin/entitlements`;

  return (
    <DashboardShell title={c.entitlements.title} subtitle={c.entitlements.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      <div className="audit-toolbar">
        <Link
          className={tab === "active" ? "btn btn--small" : "btn btn--small btn--tab"}
          href={entitlementsPath(path, "active", q, audience, dateFrom, dateTo)}
          aria-current={tab === "active" ? "page" : undefined}
        >
          {c.entitlements.tabActive}
        </Link>
        <Link
          className={tab === "revoked" ? "btn btn--small" : "btn btn--small btn--tab"}
          href={entitlementsPath(path, "revoked", q, audience, dateFrom, dateTo)}
          aria-current={tab === "revoked" ? "page" : undefined}
        >
          {c.entitlements.tabRemoved}
        </Link>
      </div>
      <div className="admin-list-filters">
        <ListToolbar
          key={`${q}-${tab}-${audience}`}
          path={path}
          query={q}
          placeholder={c.entitlements.searchPlaceholder}
          toolbar={toolbar}
          liveFilters
          preserveParams={[
            { name: "status", value: tab },
            ...(dateFrom ? [{ name: "date_from", value: dateFrom }] : []),
            ...(dateTo ? [{ name: "date_to", value: dateTo }] : []),
          ]}
          extraFilters={[
            {
              name: "audience",
              label: c.entitlements.audienceFilterLabel,
              value: audience,
              options: [...AUDIENCES],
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
            { name: "status", value: tab },
            ...(q ? [{ name: "q", value: q }] : []),
            ...(audience ? [{ name: "audience", value: audience }] : []),
          ]}
        />
      </div>

      <div className="panel-actions">
        <div className="panel-actions__group">
          <AnalyticsExportButton
            label={c.entitlements.exportCsv}
            exportingLabel={c.entitlements.exportCsvBusy}
            failedLabel={c.entitlements.exportCsvFailed}
            exportPath="/api/admin/entitlements/export"
            defaultFilename={adminExportFilenames.entitlements}
            fixedParams={{ status: tab }}
          />
        </div>
      </div>

      <Panel
        title={c.entitlements.panelTitle}
        action={result.ok ? <span className="audit-count">{c.entitlements.recordsCount(result.data.total)}</span> : undefined}
      >
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : (
          <>
            <p className="audit-intro">{c.entitlements.precedenceIntro}</p>
            {result.data.entitlements.length === 0 ? (
              <p className="audit-empty">
                {hasActiveFilters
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
                      <th scope="col">{c.entitlements.colClientCase}</th>
                      <th scope="col">{c.entitlements.colStatus}</th>
                      <th scope="col">{c.entitlements.colCreated}</th>
                      {canAdjust ? <th scope="col" className="admin-table__actions-col">{c.entitlements.colAction}</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {result.data.entitlements.map((item) => {
                      const account = portalAccount(item, c.entitlements.unassigned);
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
                          <td className="audit-when">
                            {item.created_at
                              ? formatPortalUtcDate(item.created_at, adminRouteLanguage(locale))
                              : "—"}
                          </td>
                          {canAdjust ? (
                            <td className="admin-table__actions-col">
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
            <Pager
              path={path}
              pages
              keep={{ q, status: tab, audience, date_from: dateFrom, date_to: dateTo }}
              offset={result.data.offset}
              limit={result.data.limit}
              total={result.data.total}
              pager={pager}
            />
          </>
        )}
      </Panel>
    </DashboardShell>
  );
}