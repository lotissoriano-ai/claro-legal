import Link from "next/link";
import { getUser } from "@propelauth/nextjs/server/app-router";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import { customerNav } from "@/lib/portalNav";
import { customerPortalCopy } from "@/modules/m4-locale";
import { caseKindLabel, questionnaireCta } from "@/modules/m4-locale/copy/matterDisplay";
import { languageOf } from "@/lib/locale";
import { CaseGuide } from "@/components/matters/CaseGuide";
import { MatterTable } from "@/components/matters/MatterTable";
import { loadMatterList, openMatter, placeName } from "@/lib/matters";

export default async function CustomerDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const c = customerPortalCopy(lang);
  const user = await getUser();
  const result = await loadMatterList("me", lang);
  const matters = result.ok ? result.matters : [];
  const current = openMatter(matters);
  const inProgress = matters.filter((matter) => matter.status === "in_progress" || matter.status === "draft").length;
  const complete = matters.filter((matter) => matter.status === "complete").length;
  const matterKey = current ? current.id.trim().toLowerCase() : "";
  const overviewHref = matterKey ? `/${locale}/matters/${matterKey}/overview` : `/${locale}/matters`;
  const questionnaireHref = matterKey ? `/${locale}/matters/${matterKey}/questionnaire` : overviewHref;

  return (
    <DashboardShell
      title={c.dashboard.title}
      subtitle={user ? c.dashboard.subtitleSignedIn(user.email ?? "") : c.dashboard.subtitleGuest}
      role={c.roleClient}
      nav={customerNav(locale)}
    >
      <div className="stats-grid">
        <StatCard label={c.dashboard.statsYourCases} value={String(matters.length)} hint={c.dashboard.statsYourCasesHint} />
        <StatCard label={c.dashboard.statsOpen} value={String(inProgress)} hint={c.dashboard.statsOpenHint} />
        <StatCard label={c.dashboard.statsComplete} value={String(complete)} hint={c.dashboard.statsCompleteHint} />
      </div>

      {!result.ok ? (
        <Panel title={c.dashboard.panelYourCases}>
          <p className="audit-empty">{result.message}</p>
        </Panel>
      ) : current ? (
        <div className="portal-split">
          <Panel title={c.dashboard.panelContinue} action={<StatusPill value={current.status} locale={locale} percent={current.progress_percent} />}>
            <dl className="fact-grid">
              <div>
                <dt>{c.facts.matter}</dt>
                <dd className="text-break">{caseKindLabel(current.matter_type_code, lang)}</dd>
              </div>
              <div>
                <dt>{c.facts.place}</dt>
                <dd className="text-break">{placeName(current.jurisdiction_code)}</dd>
              </div>
              <div>
                <dt>{c.facts.package}</dt>
                <dd className="text-break">{current.package_name}</dd>
              </div>
              <div className="fact-grid__wide">
                <dt>{c.facts.nameOnCase}</dt>
                <dd className="text-break" title={current.client_name?.trim() || undefined}>
                  {current.client_name?.trim() || c.facts.notRecorded}
                </dd>
              </div>
            </dl>
            <div className="portal-actions">
              <Link className="btn btn--primary" href={questionnaireHref}>
                {questionnaireCta(current.status, lang)}
              </Link>
              <Link className="btn" href={overviewHref}>
                {c.actions.caseDetails}
              </Link>
            </div>
          </Panel>
          <Panel title={c.dashboard.panelWhatNext}>
            <CaseGuide audience="client" locale={locale} />
          </Panel>
        </div>
      ) : (
        <Panel title={c.dashboard.panelYourCases}>
          <p className="audit-empty">{c.matters.empty}</p>
        </Panel>
      )}

      {result.ok && matters.length > 0 ? (
        <Panel title={c.dashboard.panelAllCases} action={<span className="audit-count">{matters.length}</span>}>
          <MatterTable
            matters={matters}
            lead="matter"
            empty={c.matters.empty}
            locale={locale}
            hrefFor={(matter) => `/${locale}/matters/${matter.id.trim().toLowerCase()}/overview`}
          />
        </Panel>
      ) : null}
    </DashboardShell>
  );
}