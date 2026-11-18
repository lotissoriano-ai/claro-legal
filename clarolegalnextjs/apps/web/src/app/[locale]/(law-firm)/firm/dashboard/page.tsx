import Link from "next/link";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import { CaseGuide } from "@/components/matters/CaseGuide";
import { MatterTable } from "@/components/matters/MatterTable";
import { caseKind, clientLabel, loadMatterList, placeName, questionnaireAction } from "@/lib/matters";

const firmNav = (locale: string) => [
  { href: `/${locale}/firm/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/firm/matters`, label: "Client matters", icon: "§" },
  { href: `/${locale}/firm/account`, label: "Firm profile", icon: "⚙" },
];

export default async function FirmDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const result = await loadMatterList("firm");
  const matters = result.ok ? result.matters : [];
  const firmName = matters.find((matter) => matter.firm_name)?.firm_name ?? "Your firm";
  const open = matters.filter((matter) => matter.status === "draft" || matter.status === "in_progress");
  const complete = matters.filter((matter) => matter.status === "complete").length;
  const attention = open[0];

  return (
    <DashboardShell
      title={firmName}
      subtitle="Client cases assigned to this firm."
      role="Law firm"
      nav={firmNav(locale)}
    >
      <div className="stats-grid">
        <StatCard label="Client cases" value={String(matters.length)} hint="Assigned to this firm" />
        <StatCard label="Still open" value={String(open.length)} hint="Questionnaire not finished" />
        <StatCard label="Complete" value={String(complete)} hint="Required answers finished" />
      </div>

      {!result.ok ? (
        <Panel title="Client cases">
          <p className="audit-empty">{result.message}</p>
        </Panel>
      ) : (
        <div className="portal-split">
          <Panel title="Needs attention" action={attention ? <StatusPill value={attention.status} /> : undefined}>
            {attention ? (
              <>
                <dl className="fact-grid">
                  <div>
                    <dt>Client</dt>
                    <dd>{clientLabel(attention)}</dd>
                  </div>
                  <div>
                    <dt>Matter</dt>
                    <dd>{caseKind(attention)}</dd>
                  </div>
                  <div>
                    <dt>Place</dt>
                    <dd>{placeName(attention.jurisdiction_code)}</dd>
                  </div>
                  <div>
                    <dt>Waiting</dt>
                    <dd>{open.length === 1 ? "1 open case" : `${open.length} open cases`}</dd>
                  </div>
                </dl>
                <div className="portal-actions">
                  <Link className="btn btn--primary" href={`/${locale}/firm/matters/${attention.id}/questionnaire`}>
                    {questionnaireAction(attention.status)}
                  </Link>
                  <Link className="btn" href={`/${locale}/firm/matters/${attention.id}`}>
                    Open case
                  </Link>
                </div>
              </>
            ) : (
              <p className="audit-empty">
                {matters.length === 0
                  ? "No client cases are assigned to this firm yet."
                  : "Every assigned questionnaire is complete."}
              </p>
            )}
          </Panel>
          <Panel title="How a client case moves">
            <CaseGuide audience="firm" />
          </Panel>
        </div>
      )}

      {result.ok && matters.length > 0 ? (
        <Panel title="All client cases" action={<span className="audit-count">{matters.length}</span>}>
          <MatterTable
            matters={matters}
            lead="client"
            empty="No client cases are assigned to this firm yet."
            hrefFor={(matter) => `/${locale}/firm/matters/${matter.id}`}
          />
        </Panel>
      ) : null}
    </DashboardShell>
  );
}
