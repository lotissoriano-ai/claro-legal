import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { QuestionnaireRunner } from "@/components/questionnaire/QuestionnaireRunner";
import { loadMatter, matterPageTitle } from "@/lib/matters";

const customerNav = (locale: string) => [
  { href: `/${locale}/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/matters`, label: "My matters", icon: "§" },
  { href: `/${locale}/account/settings`, label: "Settings", icon: "⚙" },
];

export default async function MatterQuestionnairePage({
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
      title={`${matterPageTitle(matter)} questionnaire`}
      subtitle="Answers save as you go. You can leave and pick up where you stopped."
      role="Client"
      nav={customerNav(locale)}
    >
      <QuestionnaireRunner matterId={matter.id} locale={locale} exitHref={`/${locale}/matters/${matter.id}/overview`} />
    </DashboardShell>
  );
}
