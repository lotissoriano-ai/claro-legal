import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CaseOverview } from "@/components/matters/CaseOverview";
import { clientLabel, placeName, resolveClientMatter } from "@/lib/matters";
import { customerNav } from "@/lib/portalNav";
import { customerPortalCopy } from "@/modules/m4-locale";
import { caseKindLabel } from "@/modules/m4-locale/copy/matterDisplay";
import { languageOf } from "@/lib/locale";

export default async function MatterOverviewPage({
  params,
}: {
  params: Promise<{ locale: string; matterId: string }>;
}) {
  const { locale, matterId } = await params;
  const lang = languageOf(locale);
  const c = customerPortalCopy(lang);
  const matter = await resolveClientMatter(matterId, lang);
  if (!matter) {
    redirect(`/${locale}/matters`);
  }

  const kind = caseKindLabel(matter.matter_type_code, lang);
  const place = placeName(matter.jurisdiction_code);

  return (
    <DashboardShell
      title={clientLabel(matter)}
      subtitle={c.matters.overviewSubtitle(kind, place)}
      role={c.roleClient}
      nav={customerNav(locale)}
    >
      <CaseOverview
        matter={matter}
        audience="client"
        locale={locale}
        questionnaireHref={`/${locale}/matters/${matter.id}/questionnaire`}
      />
    </DashboardShell>
  );
}