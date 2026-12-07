import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { MatterTable } from "@/components/matters/MatterTable";
import { loadMatterList } from "@/lib/matters";
import { firmNav } from "@/lib/portalNav";
import { adminRouteLanguage, firmCopyForRoute } from "@/modules/m4-locale";

export default async function FirmMattersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = adminRouteLanguage(locale);
  const f = firmCopyForRoute(locale);
  const result = await loadMatterList("firm", lang);

  return (
    <DashboardShell title={f.matters.title} subtitle={f.matters.subtitle} role={f.roleFirm} nav={firmNav(locale)}>
      <Panel
        title={f.matters.panelClients}
        action={result.ok ? <span className="audit-count">{result.matters.length}</span> : undefined}
      >
        {result.ok ? (
          <MatterTable
            matters={result.matters}
            lead="client"
            empty={f.matters.empty}
            locale={locale}
            hrefFor={(matter) => `/${locale}/firm/matters/${matter.id}`}
          />
        ) : (
          <p className="audit-empty">{result.message}</p>
        )}
      </Panel>
    </DashboardShell>
  );
}