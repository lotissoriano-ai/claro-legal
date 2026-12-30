import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { WhatsAppConsentControl } from "@/components/portal/WhatsAppConsentControl";
import { loadAccess } from "@/lib/access";
import { customerNav } from "@/lib/portalNav";
import { languageOf } from "@/lib/locale";
import { customerPortalCopy, whatsappSettingsCopy } from "@/modules/m4-locale";

export default async function AccountWhatsappPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const c = customerPortalCopy(lang);
  const w = whatsappSettingsCopy(lang);
  const access = await loadAccess();

  if (!access.ok || !access.access.portals.client) {
    redirect(`/${locale}/dashboard`);
  }

  if (!access.access.notifications.questionnaire_reminder_whatsapp_enabled) {
    redirect(`/${locale}/account/settings`);
  }

  return (
    <DashboardShell
      title={w.title}
      subtitle={w.subtitle}
      role={c.roleClient}
      nav={customerNav(locale)}
    >
      <Panel title={w.title}>
        <WhatsAppConsentControl
          copy={w}
          initialMobile={access.access.user.mobile_phone}
        />
        <p className="portal-settings-actions">
          <Link className="btn btn--small btn--ghost" href={`/${locale}/account/settings`}>
            {w.backToSettings}
          </Link>
        </p>
      </Panel>
    </DashboardShell>
  );
}