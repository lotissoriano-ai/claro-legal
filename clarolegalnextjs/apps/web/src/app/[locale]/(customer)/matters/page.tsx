import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { MatterTable } from "@/components/matters/MatterTable";
import { loadMatterList } from "@/lib/matters";
import { customerNav } from "@/lib/portalNav";
import { customerPortalCopy } from "@/modules/m4-locale";
import { shellCopy } from "@/i18n/shell";
import { languageOf } from "@/lib/locale";

export default async function MattersListPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const t = shellCopy(lang);
  const c = customerPortalCopy(lang);
  const result = await loadMatterList("me", lang);

  return (
    <DashboardShell
      title={t.nav.matters}
      subtitle={c.matters.listSubtitle}
      role={c.roleClient}
      nav={customerNav(locale)}
    >
      <Panel title={c.matters.panelTitle} action={result.ok ? <span className="audit-count">{result.matters.length}</span> : undefined}>
        {result.ok ? (
          <MatterTable
            matters={result.matters}
            lead="matter"
            empty={c.matters.empty}
            locale={locale}
            hrefFor={(matter) => `/${locale}/matters/${matter.id.trim().toLowerCase()}/overview`}
          />
        ) : (
          <p className="audit-empty">{result.message}</p>
        )}
      </Panel>
    </DashboardShell>
  );
}