import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { loadMatterList } from "@/lib/matters";

const firmNav = (locale: string) => [
  { href: `/${locale}/firm/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/firm/matters`, label: "Client matters", icon: "§" },
  { href: `/${locale}/firm/account`, label: "Firm profile", icon: "⚙" },
];

export default async function FirmAccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const result = await loadMatterList("firm");
  const matters = result.ok ? result.matters : [];
  const firmName = matters.find((matter) => matter.firm_name)?.firm_name ?? "Your firm";
  const open = matters.filter((matter) => matter.status === "draft" || matter.status === "in_progress").length;
  const complete = matters.filter((matter) => matter.status === "complete").length;

  return (
    <DashboardShell title="Firm profile" subtitle="The firm these client cases belong to." role="Law firm" nav={firmNav(locale)}>
      <Panel title={firmName}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : (
          <dl className="fact-grid">
            <div>
              <dt>Firm</dt>
              <dd>{firmName}</dd>
            </div>
            <div>
              <dt>Client cases</dt>
              <dd>{matters.length}</dd>
            </div>
            <div>
              <dt>Still open</dt>
              <dd>{open}</dd>
            </div>
            <div>
              <dt>Complete</dt>
              <dd>{complete}</dd>
            </div>
          </dl>
        )}
      </Panel>
      {result.ok && matters.length > 0 ? (
        <Panel title="Cases by status">
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Status</th>
                  <th scope="col">Cases</th>
                </tr>
              </thead>
              <tbody>
                {["draft", "in_progress", "review_ready", "generating", "complete"].map((status) => {
                  const count = matters.filter((matter) => matter.status === status).length;
                  if (count === 0) return null;
                  return (
                    <tr key={status}>
                      <td>
                        <StatusPill value={status} />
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
