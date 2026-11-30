import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { FirmAddClientForm } from "@/components/matters/FirmAddClientForm";
import { MatterTable } from "@/components/matters/MatterTable";
import { loadFirmClientSlots, loadMatterList } from "@/lib/matters";
import { firmNav } from "@/lib/portalNav";
import { adminRouteLanguage, firmCopyForRoute } from "@/modules/m4-locale";
import { addFirmClientAction } from "./actions";

export default async function FirmMattersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = adminRouteLanguage(locale);
  const f = firmCopyForRoute(locale);
  const [result, slots] = await Promise.all([loadMatterList("firm", lang), loadFirmClientSlots()]);
  const slotsAvailable = slots?.slots_available ?? 0;

  return (
    <DashboardShell title={f.matters.title} subtitle={f.matters.subtitle} role={f.roleFirm} nav={firmNav(locale)}>
      <Panel title={f.matters.panelAddClient}>
        <FirmAddClientForm
          locale={locale}
          slotsAvailable={slotsAvailable}
          createClient={addFirmClientAction.bind(null, locale)}
        />
      </Panel>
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