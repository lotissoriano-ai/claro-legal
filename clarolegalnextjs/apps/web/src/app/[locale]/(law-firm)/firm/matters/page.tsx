import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { FirmAddClientForm } from "@/components/matters/FirmAddClientForm";
import { MatterTable } from "@/components/matters/MatterTable";
import { loadFirmClientSlots, loadMatterList } from "@/lib/matters";
import { addFirmClientAction } from "./actions";

const firmNav = (locale: string) => [
  { href: `/${locale}/firm/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/firm/matters`, label: "Client matters", icon: "§" },
  { href: `/${locale}/firm/account`, label: "Firm profile", icon: "⚙" },
];

export default async function FirmMattersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [result, slots] = await Promise.all([loadMatterList("firm"), loadFirmClientSlots()]);
  const slotsAvailable = slots?.slots_available ?? 0;

  return (
    <DashboardShell
      title="Client matters"
      subtitle="Purchase slots, then add each client and start their questionnaire."
      role="Law firm"
      nav={firmNav(locale)}
    >
      <Panel title="Add client">
        <FirmAddClientForm
          locale={locale}
          slotsAvailable={slotsAvailable}
          createClient={addFirmClientAction.bind(null, locale)}
        />
      </Panel>
      <Panel title="Clients" action={result.ok ? <span className="audit-count">{result.matters.length}</span> : undefined}>
        {result.ok ? (
          <MatterTable
            matters={result.matters}
            lead="client"
            empty="No client cases are assigned to this firm yet."
            hrefFor={(matter) => `/${locale}/firm/matters/${matter.id}`}
          />
        ) : (
          <p className="audit-empty">{result.message}</p>
        )}
      </Panel>
    </DashboardShell>
  );
}
