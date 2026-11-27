import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { QuestionnaireRunner } from "@/components/questionnaire/QuestionnaireRunner";
import { loadAccess } from "@/lib/access";
import { readInitialLocale } from "@/lib/initialLocale";
import { clientLabel, loadMatter } from "@/lib/matters";
import { customerNav } from "@/lib/portalNav";
import { resolveDisplayLocale } from "@/lib/localeResolve";
import { switchLocaleInPath, languageOf } from "@/lib/locale";
import { QuestionnaireLocaleShell, questionnaireShellCopy } from "@/modules/m4-locale";

export default async function MatterQuestionnairePage({
  params,
}: {
  params: Promise<{ locale: string; matterId: string }>;
}) {
  const { locale, matterId } = await params;
  const [matter, access, initialLocale] = await Promise.all([loadMatter(matterId), loadAccess(), readInitialLocale()]);
  if (!matter || matter.firm_name) {
    redirect(`/${locale}/matters`);
  }
  const displayLocale = resolveDisplayLocale({
    pathLocale: locale,
    matterLocale: matter.preferred_locale,
    userLocale: access.ok ? access.access.user.locale : null,
    initialLocale,
  });
  if (displayLocale !== locale) {
    redirect(switchLocaleInPath(`/${locale}/matters/${matterId}/questionnaire`, displayLocale));
  }

  const shell = questionnaireShellCopy(languageOf(locale));

  return (
    <QuestionnaireLocaleShell locale={locale}>
      <DashboardShell
        title={shell.pageTitle(clientLabel(matter))}
        subtitle={shell.customerSubtitle}
        role="Client"
        nav={customerNav(locale)}
        matterId={matter.id}
      >
        <QuestionnaireRunner
          matterId={matter.id}
          locale={locale}
          exitHref={`/${locale}/matters/${matter.id}/overview`}
        />
      </DashboardShell>
    </QuestionnaireLocaleShell>
  );
}
