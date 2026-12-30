import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { QuestionnaireRunner } from "@/components/questionnaire/QuestionnaireRunner";
import { loadAccess } from "@/lib/access";
import { documentsEnabled } from "@/lib/documentsEnabled";
import { readInitialLocale } from "@/lib/initialLocale";
import { clientLabel, resolveClientMatter } from "@/lib/matters";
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
  const lang = languageOf(locale);
  const [matter, access, initialLocale] = await Promise.all([
    resolveClientMatter(matterId, lang),
    loadAccess(),
    readInitialLocale(),
  ]);
  if (!matter) {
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
          matterStatus={matter.status}
          documentsEnabled={documentsEnabled()}
          exitHref={`/${locale}/matters/${matter.id}/overview`}
        />
      </DashboardShell>
    </QuestionnaireLocaleShell>
  );
}
