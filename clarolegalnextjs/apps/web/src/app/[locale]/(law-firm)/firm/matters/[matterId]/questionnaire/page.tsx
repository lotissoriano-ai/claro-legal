import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { QuestionnaireRunner } from "@/components/questionnaire/QuestionnaireRunner";
import { clientLabel, loadMatter } from "@/lib/matters";

const firmNav = (locale: string) => [
  { href: `/${locale}/firm/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/firm/matters`, label: "Client matters", icon: "§" },
  { href: `/${locale}/firm/account`, label: "Firm profile", icon: "⚙" },
];

export default async function FirmMatterQuestionnairePage({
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
      title={`${clientLabel(matter)} — questionnaire`}
      subtitle={`${matter.firm_name} is completing this client's questionnaire.`}
      role="Law firm"
      nav={firmNav(locale)}
    >
      <QuestionnaireRunner matterId={matter.id} locale={locale} exitHref={`/${locale}/firm/matters/${matter.id}`} />
    </DashboardShell>
  );
}
