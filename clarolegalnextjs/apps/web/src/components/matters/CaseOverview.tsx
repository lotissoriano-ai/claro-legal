import Link from "next/link";
import { StatusPill } from "@/components/admin/StatusPill";
import { Panel } from "@/components/dashboard/DashboardShell";
import { CaseGuide } from "@/components/matters/CaseGuide";
import { caseKind, clientLabel, placeName, questionnaireAction, type ClientMatter } from "@/lib/matters";

export function CaseOverview({
  matter,
  questionnaireHref,
  audience,
}: {
  matter: ClientMatter;
  questionnaireHref: string;
  audience: "client" | "firm";
}) {
  const facts = [
    ["Name on the case", matter.client_name?.trim() || "Not recorded"],
    ["Matter", caseKind(matter)],
    ["Place", placeName(matter.jurisdiction_code)],
    ["Package", matter.package_name],
    ...(matter.firm_name ? [["Law firm", matter.firm_name] as const] : []),
  ];

  return (
    <>
      <Panel title={clientLabel(matter)} action={<StatusPill value={matter.status} />}>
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
            {questionnaireAction(matter.status)}
          </Link>
        </div>
      </Panel>
      <Panel title="What happens on this case">
        <CaseGuide audience={audience} />
      </Panel>
    </>
  );
}
