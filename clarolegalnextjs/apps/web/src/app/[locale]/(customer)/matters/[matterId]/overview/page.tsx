import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CaseOverview } from "@/components/matters/CaseOverview";
import { caseKind, clientLabel, loadMatter, placeName } from "@/lib/matters";

const customerNav = (locale: string) => [
  { href: `/${locale}/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/matters`, label: "My matters", icon: "§" },
  { href: `/${locale}/account/settings`, label: "Settings", icon: "⚙" },
];

export default async function MatterOverviewPage({
  params,
}: {
  params: Promise<{ locale: string; matterId: string }>;
}) {
  const { locale, matterId } = await params;
  const matter = await loadMatter(matterId);
  if (!matter || matter.firm_name) {
    redirect(`/${locale}/matters`);
  }

  return (
    <DashboardShell
      title={clientLabel(matter)}
      subtitle={`${caseKind(matter)} · ${placeName(matter.jurisdiction_code)}`}
      role="Client"
      nav={customerNav(locale)}
    >
      <CaseOverview
        matter={matter}
        audience="client"
        questionnaireHref={`/${locale}/matters/${matter.id}/questionnaire`}
      />
    </DashboardShell>
  );
}
