import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { MatterTable } from "@/components/matters/MatterTable";
import { loadMatterList } from "@/lib/matters";

const customerNav = (locale: string) => [
  { href: `/${locale}/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/matters`, label: "My matters", icon: "§" },
  { href: `/${locale}/account/settings`, label: "Settings", icon: "⚙" },
];

export default async function MattersListPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const result = await loadMatterList("me");

  return (
    <DashboardShell
      title="My matters"
      subtitle="Each case keeps its own questionnaire and saved answers."
      role="Client"
      nav={customerNav(locale)}
    >
      <Panel title="Your cases" action={result.ok ? <span className="audit-count">{result.matters.length}</span> : undefined}>
        {result.ok ? (
          <MatterTable
            matters={result.matters}
            lead="matter"
            empty="No case is assigned to this login yet."
            hrefFor={(matter) => `/${locale}/matters/${matter.id}/overview`}
          />
        ) : (
          <p className="audit-empty">{result.message}</p>
        )}
      </Panel>
    </DashboardShell>
  );
}
