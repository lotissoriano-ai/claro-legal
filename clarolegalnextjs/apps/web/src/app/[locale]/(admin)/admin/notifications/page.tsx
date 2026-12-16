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
import { adminCopyForRoute } from "@/modules/m4-locale";

const COPY = {
  en: {
    title: "Notifications",
    subtitle: "Email timing and delivery policy for Claro-sent messages.",
    panel: "Questionnaire reminder",
    idleDaysLabel: "Reminder Notification/Email Delay (Days)",
    idleDaysHint: "Specify the number of days after which the reminder email should be sent.",
    save: "Save settings",
    saving: "Saving…",
    saved: "Settings saved.",
    error: "Settings could not be saved.",
  },
  es: {
    title: "Notificaciones",
    subtitle: "Política de correos enviados por Claro.",
    panel: "Recordatorio del cuestionario",
    idleDaysLabel: "Demora del recordatorio por correo (días)",
    idleDaysHint: "Indique cuántos días deben transcurrir antes de enviar el correo de recordatorio.",
    save: "Guardar",
    saving: "Guardando…",
    saved: "Configuración guardada.",
    error: "No se pudo guardar.",
  },
};

export default async function AdminNotificationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const portal = adminCopyForRoute(locale);
  const lang = locale.startsWith("es") ? "es" : "en";
  const c = COPY[lang];

  const me = await loadAdminMe();
  if (!me.ok || !adminCanManageNotificationSettings(me.data)) {
    redirect(`/${locale}/admin/dashboard`);
  }

  const [nav, settings] = await Promise.all([adminNavigation(locale), loadAdminNotificationSettings()]);
  const initial = settings.ok
    ? settings.data
    : { questionnaire_reminder_idle_days: 7, idle_days_min: 0, idle_days_max: 90 };

  return (
    <DashboardShell
      title={c.title}
      subtitle={c.subtitle}
      role={adminConsoleRole(me.data, locale)}
      nav={nav}
    >
      {!settings.ok ? <p className="signin-message">{portal.common.platformLoadFailed}</p> : null}
      <div className="notification-settings-panel">
        <Panel title={c.panel} hint="">
          <NotificationSettingsForm
          initial={initial}
          labels={{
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