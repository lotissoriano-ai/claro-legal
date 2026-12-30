import { redirect } from "next/navigation";
import { NotificationSettingsForm } from "@/components/admin/NotificationSettingsForm";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminCanManageNotificationSettings,
  adminConsoleRole,
  adminNavigation,
  loadAdminMe,
  loadAdminNotificationSettings,
} from "@/lib/admin";
import { languageOf, type AppLanguage } from "@/lib/locale";
import { adminCopyForRoute } from "@/modules/m4-locale";
import type { AdminNotificationSettings } from "@/lib/adminTypes";

const COPY = {
  en: {
    title: "Notifications",
    subtitle: "Email timing and delivery policy for Claro-sent messages.",
    panel: "Questionnaire reminder",
    panelHint:
      "Turn off Email and WhatsApp to stop all reminders. Reminder language is set by each client under Account settings. The delay counts from the last questionnaire activity.",
    emailLabel: "Email",
    emailHint: "Send the incomplete questionnaire reminder by email.",
    whatsappLabel: "WhatsApp",
    whatsappHint: "Send the incomplete questionnaire reminder by WhatsApp when a number is on file.",
    toggleOn: "ON",
    toggleOff: "OFF",
    idleDaysLabel: "Reminder delay (days)",
    idleDaysHint: "Days after the last questionnaire activity before a reminder is sent.",
    save: "Save settings",
    saving: "Saving…",
    saved: "Settings saved.",
    error: "Settings could not be saved.",
  },
  es: {
    title: "Notificaciones",
    subtitle: "Política de correos enviados por Claro.",
    panel: "Recordatorio del cuestionario",
    panelHint:
      "Desactive correo y WhatsApp para detener los recordatorios. El idioma lo define cada cliente en Configuración de cuenta. Los días se cuentan desde la última actividad.",
    emailLabel: "Correo",
    emailHint: "Enviar el recordatorio del cuestionario incompleto por correo.",
    whatsappLabel: "WhatsApp",
    whatsappHint: "Enviar el recordatorio por WhatsApp cuando haya un número registrado.",
    toggleOn: "ON",
    toggleOff: "OFF",
    idleDaysLabel: "Demora del recordatorio (días)",
    idleDaysHint: "Días desde la última actividad del cuestionario antes de enviar el recordatorio.",
    save: "Guardar",
    saving: "Guardando…",
    saved: "Configuración guardada.",
    error: "No se pudo guardar.",
  },
};

export default async function AdminNotificationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const portal = adminCopyForRoute(locale);
  const lang: AppLanguage = languageOf(locale);
  const c = COPY[lang];

  const me = await loadAdminMe();
  if (!me.ok || !adminCanManageNotificationSettings(me.data)) {
    redirect(`/${locale}/admin/dashboard`);
  }

  const [nav, settings] = await Promise.all([adminNavigation(locale), loadAdminNotificationSettings()]);
  const initial: AdminNotificationSettings = settings.ok
    ? settings.data
    : {
        questionnaire_reminder_idle_days: 7,
        questionnaire_reminder_email_enabled: true,
        questionnaire_reminder_whatsapp_enabled: true,
        idle_days_min: 0,
        idle_days_max: 90,
      };

  return (
    <DashboardShell
      title={c.title}
      subtitle={c.subtitle}
      showPageInfoTip={false}
      role={adminConsoleRole(me.data, locale)}
      nav={nav}
    >
      {!settings.ok ? <p className="signin-message">{portal.common.platformLoadFailed}</p> : null}
      <div className="notification-settings-panel">
        <Panel title={c.panel} hint={c.panelHint}>
          <NotificationSettingsForm
            initial={initial}
            labels={{
              emailLabel: c.emailLabel,
              emailHint: c.emailHint,
              whatsappLabel: c.whatsappLabel,
              whatsappHint: c.whatsappHint,
              toggleOn: c.toggleOn,
              toggleOff: c.toggleOff,
              idleDaysLabel: c.idleDaysLabel,
              idleDaysHint: c.idleDaysHint,
              save: c.save,
              saving: c.saving,
              saved: c.saved,
              error: c.error,
            }}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}