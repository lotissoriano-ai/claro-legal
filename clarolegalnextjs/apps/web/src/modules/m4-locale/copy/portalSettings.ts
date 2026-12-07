import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type PortalSettingsAudience = "client" | "firm" | "staff";

export type PortalSettingsCopy = {
  title: Record<PortalSettingsAudience, string>;
  subtitle: Record<PortalSettingsAudience, string>;
  accountPanel: string;
  accountEmailLabel: string;
  accountNoEmail: string;
  accountStaffRolesLabel: string;
  accountPasswordLead: string;
  accountPasswordLink: string;
  communicationPanel: string;
  communicationLead: string;
  communicationComingSoon: string;
  communicationPrivacy: string;
  communicationSoonBadge: string;
};

const EN: PortalSettingsCopy = {
  title: {
    client: "Account settings",
    firm: "Account settings",
    staff: "Account settings",
  },
  subtitle: {
    client: "How we may contact you about your cases.",
    firm: "Your firm login and contact preferences.",
    staff: "Your staff login and contact preferences for console notices.",
  },
  accountPanel: "Sign-in",
  accountEmailLabel: "Email",
  accountNoEmail: "No email on file",
  accountStaffRolesLabel: "Staff roles",
  accountPasswordLead: "Password and two-factor authentication are managed through the secure sign-in service.",
  accountPasswordLink: "Reset password",
  communicationPanel: "Notifications",
  communicationLead:
    "Email reminders and optional WhatsApp nudges will appear here when notification preferences are enabled for your environment.",
  communicationComingSoon:
    "Preference controls are not available in this build yet. You will be able to opt in and choose channels without putting case details in messages.",
  communicationPrivacy:
    "When live, messages will only include a generic note and a link to sign in—never questionnaire answers or document contents.",
  communicationSoonBadge: "Coming soon",
};

const ES: PortalSettingsCopy = {
  title: {
    client: "Configuración de cuenta",
    firm: "Configuración de cuenta",
    staff: "Configuración de cuenta",
  },
  subtitle: {
    client: "Cómo podemos contactarle sobre sus asuntos.",
    firm: "Su acceso de despacho y preferencias de contacto.",
    staff: "Su acceso de personal y avisos de la consola.",
  },
  accountPanel: "Inicio de sesión",
  accountEmailLabel: "Correo",
  accountNoEmail: "Sin correo registrado",
  accountStaffRolesLabel: "Roles de personal",
  accountPasswordLead: "La contraseña y la autenticación en dos pasos se gestionan en el servicio seguro de inicio de sesión.",
  accountPasswordLink: "Restablecer contraseña",
  communicationPanel: "Notificaciones",
  communicationLead:
    "Los recordatorios por correo y los avisos opcionales por WhatsApp aparecerán aquí cuando las preferencias estén activas en su entorno.",
  communicationComingSoon:
    "Los controles de preferencias aún no están disponibles en esta versión. Podrá optar por canal sin incluir detalles del caso en los mensajes.",
  communicationPrivacy:
    "Cuando estén activas, los mensajes solo incluirán una nota genérica y un enlace para iniciar sesión, nunca respuestas del cuestionario ni documentos.",
  communicationSoonBadge: "Próximamente",
};

export function portalSettingsCopy(language: AppLanguage): PortalSettingsCopy {
  return pickLang(language, EN, ES);
}