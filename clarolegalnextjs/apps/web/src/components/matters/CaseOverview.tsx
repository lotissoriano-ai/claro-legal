import Link from "next/link";
import { StatusPill } from "@/components/admin/StatusPill";
import { Panel } from "@/components/dashboard/DashboardShell";
import { CaseDocuments } from "@/components/matters/CaseDocuments";
import { CaseGuide } from "@/components/matters/CaseGuide";
import { caseKindLabel, questionnaireCta } from "@/modules/m4-locale/copy/matterDisplay";
import { customerPortalCopy } from "@/modules/m4-locale/copy/customerPortal";
import { firmPortalCopy } from "@/modules/m4-locale/copy/firmPortal";
import { clientLabel, placeName, type ClientMatter } from "@/lib/matters";
import { documentsEnabled } from "@/lib/documentsEnabled";
import { languageOf } from "@/lib/locale";

export function CaseOverview({
  matter,
  questionnaireHref,
  audience,
  locale,
}: {
  matter: ClientMatter;
  questionnaireHref: string;
  audience: "client" | "firm";
  locale: string;
}) {
  const lang = languageOf(locale);
  const c = customerPortalCopy(lang);
  const f = audience === "firm" ? firmPortalCopy(lang) : null;
  const facts: [string, string][] = [
    [c.facts.nameOnCase, matter.client_name?.trim() || c.facts.notRecorded],
    ...(f
      ? ([
          [f.common.clientEmail, matter.client_email?.trim() || f.common.notRecorded],
          [f.common.clientMobile, matter.client_mobile?.trim() || f.common.notRecorded],
        ] as [string, string][])
      : []),
    [c.facts.matter, caseKindLabel(matter.matter_type_code, lang)],
    [c.facts.place, placeName(matter.jurisdiction_code)],
    [c.facts.package, matter.package_name],
    ...(matter.firm_name ? ([[c.facts.lawFirm, matter.firm_name]] as [string, string][]) : []),
  ];

  return (
    <>
      <Panel title={clientLabel(matter)} action={<StatusPill value={matter.status} locale={locale} percent={matter.progress_percent} />}>
        <dl className="fact-grid">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="portal-actions">
          <Link className="btn btn--primary" href={questionnaireHref}>
            {questionnaireCta(matter.status, lang)}
          </Link>
        </div>
      </Panel>
      {documentsEnabled() ? (
        <Panel title={lang === "es" ? "Documentos" : "Documents"} hint="">
          <CaseDocuments matterId={matter.id} locale={locale} status={matter.status} />
        </Panel>
      ) : null}
      <Panel title={c.matters.overviewPanel}>
        <CaseGuide audience={audience} locale={locale} />
      </Panel>
    </>
  );
}