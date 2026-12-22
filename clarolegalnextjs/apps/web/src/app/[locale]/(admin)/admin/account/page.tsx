import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  PortalAccountPanel,
  PortalCommunicationPanel,
  PortalSettingsGrid,
} from "@/components/portal/PortalSettingsSections";
import { adminConsoleRole, adminNavigation, loadAdminMe } from "@/lib/admin";
import { loadAccess } from "@/lib/access";
import { portalSettingsCopy } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";

export default async function AdminAccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const s = portalSettingsCopy(lang);
  const [nav, me, access] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadAccess()]);
  const roles = me.ok ? me.data.roles : [];
  const preferredLocale = access.ok ? languageOf(access.access.user.locale) : lang;

  return (
    <DashboardShell
      title={s.title.staff}
      subtitle={s.subtitle.staff}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <PortalSettingsGrid>
        <Panel title={s.accountPanel}>
          <PortalAccountPanel
            locale={locale}
            email={access.ok ? access.access.user.email : undefined}
            staffRoles={roles}
          />
        </Panel>
        <Panel title={s.communicationPanel}>
          <PortalCommunicationPanel locale={locale} preferredLocale={preferredLocale} />
        </Panel>
      </PortalSettingsGrid>
    </DashboardShell>
  );
}