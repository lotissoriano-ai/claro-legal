import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  PortalAccountPanel,
  PortalCommunicationPanel,
  PortalSettingsGrid,
} from "@/components/portal/PortalSettingsSections";
import { customerNav } from "@/lib/portalNav";
import { customerPortalCopy, portalSettingsCopy } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";

export default async function AccountSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const s = portalSettingsCopy(lang);
  const c = customerPortalCopy(lang);

  return (
    <DashboardShell
      title={s.title.client}
      subtitle={s.subtitle.client}
      role={c.roleClient}
      nav={customerNav(locale)}
    >
      <PortalSettingsGrid>
        <Panel title={s.accountPanel}>
          <PortalAccountPanel locale={locale} />
        </Panel>
        <Panel title={s.communicationPanel}>
          <PortalCommunicationPanel locale={locale} />
        </Panel>
      </PortalSettingsGrid>
    </DashboardShell>
  );
}