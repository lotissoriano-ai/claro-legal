import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { loadMatterList } from "@/lib/matters";
import { firmNav } from "@/lib/portalNav";
import { adminRouteLanguage, firmCopyForRoute } from "@/modules/m4-locale";

export default async function FirmAccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = adminRouteLanguage(locale);
  const f = firmCopyForRoute(locale);
  const result = await loadMatterList("firm", lang);
  const matters = result.ok ? result.matters : [];
  const firmName = matters.find((matter) => matter.firm_name)?.firm_name ?? f.common.yourFirm;
  const open = matters.filter((matter) => matter.status === "draft" || matter.status === "in_progress").length;
  const complete = matters.filter((matter) => matter.status === "complete").length;

  return (
    <DashboardShell title={f.account.title} subtitle={f.account.subtitle} role={f.roleFirm} nav={firmNav(locale)}>
      <Panel title={firmName}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : (
          <dl className="fact-grid">
            <div>
              <dt>{f.account.colFirm}</dt>
              <dd>{firmName}</dd>
            </div>
            <div>
              <dt>{f.account.colClientCases}</dt>
              <dd>{matters.length}</dd>
            </div>
            <div>
              <dt>{f.account.colOpen}</dt>
              <dd>{open}</dd>
            </div>
            <div>
              <dt>{f.account.colComplete}</dt>
              <dd>{complete}</dd>
            </div>
          </dl>
        )}
      </Panel>
      {result.ok && matters.length > 0 ? (
        <Panel title={f.account.panelByStatus}>
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{f.account.colStatus}</th>
                  <th scope="col">{f.account.colCases}</th>
                </tr>
              </thead>
              <tbody>
                {["draft", "in_progress", "review_ready", "generating", "complete"].map((status) => {
                  const count = matters.filter((matter) => matter.status === status).length;
                  if (count === 0) return null;
                  return (
                    <tr key={status}>
                      <td>
                        <StatusPill value={status} locale={locale} />
                      </td>
                      <td>{count}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : null}
    </DashboardShell>
  );
}