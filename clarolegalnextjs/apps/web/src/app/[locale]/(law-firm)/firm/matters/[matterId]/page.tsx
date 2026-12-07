import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CaseOverview } from "@/components/matters/CaseOverview";
import { placeName, resolveFirmMatter } from "@/lib/matters";
import { firmNav } from "@/lib/portalNav";
import { adminRouteLanguage, firmCopyForRoute } from "@/modules/m4-locale";
import { caseKindLabel } from "@/modules/m4-locale/copy/matterDisplay";

export default async function FirmMatterPage({
  params,
}: {
  params: Promise<{ locale: string; matterId: string }>;
}) {
  const { locale, matterId } = await params;
  const lang = adminRouteLanguage(locale);
  const f = firmCopyForRoute(locale);
  const matter = await resolveFirmMatter(matterId, lang);
  if (!matter) {
    redirect(`/${locale}/firm/matters`);
  }
  const label = matter.client_name?.trim() || f.common.client;

  return (
    <DashboardShell
      title={label}
      subtitle={`${caseKindLabel(matter.matter_type_code, lang)} · ${placeName(matter.jurisdiction_code)} · ${matter.firm_name}`}
      role={f.roleFirm}
      nav={firmNav(locale)}
    >
      <CaseOverview
        matter={matter}
        audience="firm"
        locale={locale}
        questionnaireHref={`/${locale}/firm/matters/${matter.id}/questionnaire`}
      />
    </DashboardShell>
  );
}