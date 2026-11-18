import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CaseOverview } from "@/components/matters/CaseOverview";
import { caseKind, clientLabel, loadMatter, placeName } from "@/lib/matters";

const firmNav = (locale: string) => [
  { href: `/${locale}/firm/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/firm/matters`, label: "Client matters", icon: "§" },
  { href: `/${locale}/firm/account`, label: "Firm profile", icon: "⚙" },
];

export default async function FirmMatterPage({
  params,
}: {
  params: Promise<{ locale: string; matterId: string }>;
}) {
  const { locale, matterId } = await params;
  const matter = await loadMatter(matterId);
  if (!matter?.firm_name) {
    redirect(`/${locale}/firm/matters`);
  }

  return (
    <DashboardShell
      title={clientLabel(matter)}
      subtitle={`${caseKind(matter)} · ${placeName(matter.jurisdiction_code)} · ${matter.firm_name}`}
      role="Law firm"
      nav={firmNav(locale)}
    >
      <CaseOverview
        matter={matter}
        audience="firm"
        questionnaireHref={`/${locale}/firm/matters/${matter.id}/questionnaire`}
      />
    </DashboardShell>
  );
}
