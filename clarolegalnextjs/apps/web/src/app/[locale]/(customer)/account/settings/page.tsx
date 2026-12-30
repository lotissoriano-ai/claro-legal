import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  PortalAccountPanel,
  PortalCommunicationPanel,
  PortalSettingsGrid,
} from "@/components/portal/PortalSettingsSections";
import { loadAccess } from "@/lib/access";
import { customerNav } from "@/lib/portalNav";
import { languageOf } from "@/lib/locale";
import { customerPortalCopy, portalSettingsCopy } from "@/modules/m4-locale";

export default async function AccountSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const s = portalSettingsCopy(lang);
  const c = customerPortalCopy(lang);
  const access = await loadAccess();
  const preferredLocale = access.ok ? languageOf(access.access.user.locale) : lang;

  return (
    <DashboardShell
      title={s.title.client}
      subtitle={s.subtitle.client}
      role={c.roleClient}
      nav={customerNav(locale)}
    >
      <PortalSettingsGrid>
        <Panel title={s.accountPanel}>
          <PortalAccountPanel
            locale={locale}
            email={access.ok ? access.access.user.email : undefined}
            showDisplayName
            displayName={access.ok ? access.access.user.display_name : undefined}
            showMobilePhone
            mobilePhone={access.ok ? access.access.user.mobile_phone : undefined}
          />
        </Panel>
        <Panel title={s.communicationPanel}>
          <PortalCommunicationPanel
            locale={locale}
            preferredLocale={preferredLocale}
            showWhatsappLink={
              access.ok &&
              access.access.portals.client &&
              access.access.notifications.questionnaire_reminder_whatsapp_enabled
            }
          />
        </Panel>
      </PortalSettingsGrid>
    </DashboardShell>
  );
}