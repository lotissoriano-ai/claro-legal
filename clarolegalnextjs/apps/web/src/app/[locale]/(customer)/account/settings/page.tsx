import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { LanguageSettingsPanel } from "@/components/locale/LanguageSettingsPanel";
import { customerNav } from "@/lib/portalNav";
import { customerPortalCopy } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";

export default async function AccountSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = customerPortalCopy(languageOf(locale));

  return (
    <DashboardShell
      title={c.settings.title}
      subtitle={c.settings.subtitle}
      role={c.roleClient}
      nav={customerNav(locale)}
    >
      <Panel title={c.settings.languagePanel}>
        <LanguageSettingsPanel locale={locale} />
      </Panel>
      <Panel title={c.settings.communicationPanel}>
        <p className="timeline-meta" style={{ margin: 0 }}>
          {c.settings.communicationNote}
        </p>
      </Panel>
    </DashboardShell>
  );
}