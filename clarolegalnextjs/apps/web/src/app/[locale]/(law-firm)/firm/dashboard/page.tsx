import Link from "next/link";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel, StatCard } from "@/components/dashboard/DashboardShell";
import { CaseGuide } from "@/components/matters/CaseGuide";
import { MatterTable } from "@/components/matters/MatterTable";
import { loadMatterList, placeName } from "@/lib/matters";
import { firmNav } from "@/lib/portalNav";
import { adminRouteLanguage, firmCopyForRoute } from "@/modules/m4-locale";
import { caseKindLabel, questionnaireCta } from "@/modules/m4-locale/copy/matterDisplay";

export default async function FirmDashboardPage({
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
  const open = matters.filter((matter) => matter.status === "draft" || matter.status === "in_progress");
  const complete = matters.filter((matter) => matter.status === "complete").length;
  const attention = open[0];

  return (
    <DashboardShell title={firmName} subtitle={f.dashboard.subtitle} role={f.roleFirm} nav={firmNav(locale)}>
      <div className="stats-grid">
        <StatCard label={f.dashboard.statsCases} value={String(matters.length)} hint={f.dashboard.statsCasesHint} />
        <StatCard label={f.dashboard.statsOpen} value={String(open.length)} hint={f.dashboard.statsOpenHint} />
        <StatCard label={f.dashboard.statsComplete} value={String(complete)} hint={f.dashboard.statsCompleteHint} />
      </div>

      {!result.ok ? (
        <Panel title={f.dashboard.panelCases}>
          <p className="audit-empty">{result.message}</p>
        </Panel>
      ) : (
        <div className="portal-split">
          <Panel
            title={f.dashboard.panelAttention}
            action={attention ? <StatusPill value={attention.status} locale={locale} percent={attention.progress_percent} /> : undefined}
          >
            {attention ? (
              <>
                <dl className="fact-grid">
                  <div>
                    <dt>{f.common.client}</dt>
                    <dd>{attention.client_name?.trim() || f.common.client}</dd>
                  </div>
                  <div>
                    <dt>{f.common.matter}</dt>
                    <dd>{caseKindLabel(attention.matter_type_code, lang)}</dd>
                  </div>
                  <div>
                    <dt>{f.common.place}</dt>
                    <dd>{placeName(attention.jurisdiction_code)}</dd>
                  </div>
                  <div>
                    <dt>{f.common.waiting}</dt>
                    <dd>{f.common.openCases(open.length)}</dd>
                  </div>
                </dl>
                <div className="portal-actions">
                  <Link className="btn btn--primary" href={`/${locale}/firm/matters/${attention.id}/questionnaire`}>
                    {questionnaireCta(attention.status, lang)}
                  </Link>
                  <Link className="btn" href={`/${locale}/firm/matters/${attention.id}`}>
                    {f.common.openCase}
                  </Link>
                </div>
              </>
            ) : (
              <p className="audit-empty">
                {matters.length === 0 ? f.dashboard.emptyNoCases : f.dashboard.emptyAllComplete}
              </p>
            )}
          </Panel>
          <Panel title={f.dashboard.panelHowMoves}>
            <CaseGuide audience="firm" locale={locale} />
          </Panel>
        </div>
      )}

      {result.ok && matters.length > 0 ? (
        <Panel title={f.dashboard.panelAllCases} action={<span className="audit-count">{matters.length}</span>}>
          <MatterTable
            matters={matters}
            lead="client"
            empty={f.dashboard.emptyNoCases}
            locale={locale}
            hrefFor={(matter) => `/${locale}/firm/matters/${matter.id}`}
          />
        </Panel>
      ) : null}
    </DashboardShell>
  );
}