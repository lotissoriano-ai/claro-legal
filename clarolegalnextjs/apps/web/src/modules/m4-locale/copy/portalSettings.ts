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
  accountNameLabel: string;
  accountNameHint: string;
  accountNamePlaceholder: string;
  accountNameSave: string;
  accountNameSaved: string;
  accountNameError: string;
  accountNameInvalid: string;
  accountNameClear: string;
  accountMobileLabel: string;
  accountMobileHint: string;
  accountMobilePlaceholder: string;
  accountMobileSave: string;
  accountMobileSaved: string;
  accountMobileError: string;
  accountMobileInvalid: string;
  accountMobileClear: string;
  communicationPanel: string;
  communicationLead: string;
  communicationPreferredLanguageLabel: string;
  communicationPreferredLanguageHint: string;
  communicationPreferredLanguageSaved: string;
  communicationPreferredLanguageError: string;
  communicationComingSoon: string;
  communicationPrivacy: string;
  communicationSoonBadge: string;
  communicationWhatsappLink: string;
  communicationWhatsappHint: string;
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
  accountNameLabel: "Name",
  accountNameHint:
    "Used in email and WhatsApp reminders. Pre-filled from your purchase when available; add or update here if it was missing.",
  accountNamePlaceholder: "First and last name",
  accountNameSave: "Save",
  accountNameSaved: "Name saved.",
  accountNameError: "Name could not be saved.",
  accountNameInvalid: "Enter at least two characters (not Client or similar placeholders).",
  accountNameClear: "Clear",
  accountMobileLabel: "Mobile number",
  accountMobileHint:
    "Used for WhatsApp reminders when enabled. Pre-filled from your purchase when Woo sends billing.phone; add or update here if it was missing.",
  accountMobilePlaceholder: "+1 555 123 4567",
  accountMobileSave: "Save",
  accountMobileSaved: "Mobile number saved.",
  accountMobileError: "Mobile number could not be saved.",
  accountMobileInvalid: "Enter a phone number with 7 to 15 digits.",
  accountMobileClear: "Clear",
  communicationPanel: "Notifications",
  communicationLead:
    "Preferred language for the portal and for questionnaire reminders (email and WhatsApp when enabled).",
  communicationPreferredLanguageLabel: "Preferred language",
  communicationPreferredLanguageHint: "Saved to your account until you change it here.",
  communicationPreferredLanguageSaved: "Preferred language saved.",
  communicationPreferredLanguageError: "Language could not be saved.",
  communicationComingSoon:
    "Preference controls are not available in this build yet. You will be able to opt in and choose channels without putting case details in messages.",
  communicationPrivacy: "Messages include a sign-in link only—never answers or document contents.",
  communicationSoonBadge: "Coming soon",
  communicationWhatsappLink: "Manage WhatsApp reminders",
  communicationWhatsappHint: "Opens in this portal (paid accounts). Confirm opt-in on your phone after requesting.",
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
  accountNameLabel: "Nombre",
  accountNameHint:
    "Se usa en recordatorios por correo y WhatsApp. Se completa con su compra si está disponible; agregue o actualice aquí si faltaba.",
  accountNamePlaceholder: "Nombre y apellido",
  accountNameSave: "Guardar",
  accountNameSaved: "Nombre guardado.",
  accountNameError: "No se pudo guardar el nombre.",
  accountNameInvalid: "Ingrese al menos dos caracteres (no Cliente ni textos genéricos).",
  accountNameClear: "Borrar",
  accountMobileLabel: "Número móvil",
  accountMobileHint:
    "Se usa para recordatorios por WhatsApp cuando están activos. Se completa con su compra si Woo envía billing.phone; agregue o actualice aquí si faltaba.",
  accountMobilePlaceholder: "+1 555 123 4567",
  accountMobileSave: "Guardar",
  accountMobileSaved: "Número móvil guardado.",
  accountMobileError: "No se pudo guardar el número móvil.",
  accountMobileInvalid: "Ingrese un número de 7 a 15 dígitos.",
  accountMobileClear: "Borrar",
  communicationPanel: "Notificaciones",
  communicationLead:
    "Idioma preferido del portal y de los recordatorios de cuestionarios (correo y WhatsApp si están activos).",
  communicationPreferredLanguageLabel: "Idioma preferido",
  communicationPreferredLanguageHint: "Se guarda en su cuenta hasta que lo cambie aquí.",
  communicationPreferredLanguageSaved: "Idioma preferido guardado.",
  communicationPreferredLanguageError: "No se pudo guardar el idioma.",
  communicationComingSoon:
    "Los controles de preferencias aún no están disponibles en esta versión. Podrá optar por canal sin incluir detalles del caso en los mensajes.",
  communicationPrivacy: "Los mensajes solo incluyen un enlace para iniciar sesión, nunca respuestas ni documentos.",
  communicationSoonBadge: "Próximamente",
  communicationWhatsappLink: "Gestionar recordatorios por WhatsApp",
  communicationWhatsappHint: "Se abre en este portal (cuentas de pago). Confirme en su teléfono tras solicitar el mensaje.",
};

export function portalSettingsCopy(language: AppLanguage): PortalSettingsCopy {
  return pickLang(language, EN, ES);
}