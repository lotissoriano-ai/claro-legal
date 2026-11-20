import Link from "next/link";
import { getUser } from "@propelauth/nextjs/server/app-router";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import { CaseGuide } from "@/components/matters/CaseGuide";
import { MatterTable } from "@/components/matters/MatterTable";
import { caseKind, loadMatterList, openMatter, placeName, questionnaireAction } from "@/lib/matters";

const customerNav = (locale: string) => [
  { href: `/${locale}/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/matters`, label: "My matters", icon: "§" },
  { href: `/${locale}/account/settings`, label: "Settings", icon: "⚙" },
];

export default async function CustomerDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await getUser();
  const result = await loadMatterList("me");
  const matters = result.ok ? result.matters : [];
  const current = openMatter(matters);
  const inProgress = matters.filter((matter) => matter.status === "in_progress" || matter.status === "draft").length;
  const complete = matters.filter((matter) => matter.status === "complete").length;
  const overviewHref = current ? `/${locale}/matters/${current.id}/overview` : `/${locale}/matters`;
  const questionnaireHref = current ? `/${locale}/matters/${current.id}/questionnaire` : overviewHref;

  return (
    <DashboardShell
      title="Overview"
      subtitle={user ? `Signed in as ${user.email}.` : "Your cases."}
      role="Client"
      nav={customerNav(locale)}
    >
      <div className="stats-grid">
        <StatCard label="Your cases" value={String(matters.length)} hint="Cases on this login" />
        <StatCard label="Still open" value={String(inProgress)} hint="Questionnaire not finished" />
        <StatCard label="Complete" value={String(complete)} hint="Required answers finished" />
      </div>

      {!result.ok ? (
        <Panel title="Your cases">
          <p className="audit-empty">{result.message}</p>
        </Panel>
      ) : current ? (
        <div className="portal-split">
          <Panel title="Continue this case" action={<StatusPill value={current.status} />}>
            <dl className="fact-grid">
              <div>
                <dt>Matter</dt>
                <dd className="text-break">{caseKind(current)}</dd>
              </div>
              <div>
                <dt>Place</dt>
                <dd className="text-break">{placeName(current.jurisdiction_code)}</dd>
              </div>
              <div>
                <dt>Package</dt>
                <dd className="text-break">{current.package_name}</dd>
              </div>
              <div className="fact-grid__wide">
                <dt>Name on the case</dt>
                <dd className="text-break" title={current.client_name?.trim() || undefined}>
                  {current.client_name?.trim() || "Not recorded"}
                </dd>
              </div>
            </dl>
            <div className="portal-actions">
              <Link className="btn btn--primary" href={questionnaireHref}>
                {questionnaireAction(current.status)}
              </Link>
              <Link className="btn" href={overviewHref}>
                Case details
              </Link>
            </div>
          </Panel>
          <Panel title="What happens next">
            <CaseGuide audience="client" />
          </Panel>
        </div>
      ) : (
        <Panel title="Your cases">
          <p className="audit-empty">No case is assigned to this login yet.</p>
        </Panel>
      )}

      {result.ok && matters.length > 0 ? (
        <Panel title="All cases" action={<span className="audit-count">{matters.length}</span>}>
          <MatterTable
            matters={matters}
            lead="matter"
            empty="No case is assigned to this login yet."
            hrefFor={(matter) => `/${locale}/matters/${matter.id}/overview`}
          />
        </Panel>
      ) : null}
    </DashboardShell>
  );
}
