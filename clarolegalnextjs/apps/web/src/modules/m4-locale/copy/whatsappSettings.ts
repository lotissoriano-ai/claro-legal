import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type WhatsappSettingsCopy = {
  title: string;
  subtitle: string;
  intro: string;
  statusLabel: string;
  statusNone: string;
  statusPending: string;
  statusOptedIn: string;
  statusOptedOut: string;
  phoneLabel: string;
  phoneHint: string;
  phonePlaceholder: string;
  requestButton: string;
  requestButtonPending: string;
  requestPending: string;
  requestSent: string;
  requestError: string;
  optOutButton: string;
  optOutDone: string;
  optOutError: string;
  privacy: string;
  backToSettings: string;
};

const EN: WhatsappSettingsCopy = {
  title: "WhatsApp notifications",
  subtitle: "Opt in to receive questionnaire reminders on WhatsApp.",
  intro:
    "Messages include a sign-in link only—never answers or document contents. You can opt out here or by replying STOP on WhatsApp.",
  statusLabel: "Status",
  statusNone: "Not opted in",
  statusPending: "Opt-in pending approval on WhatsApp",
  statusOptedIn: "Opted in",
  statusOptedOut: "Opted out",
  phoneLabel: "Mobile number for WhatsApp",
  phoneHint: "We send a one-time Meta template to this number. Use the button in that message to confirm.",
  phonePlaceholder: "+1 555 123 4567",
  requestButton: "Send WhatsApp opt-in message",
  requestButtonPending: "Already sent — pending approval",
  requestPending: "Check WhatsApp and tap the confirm button in the message we sent.",
  requestSent: "Opt-in message sent. Confirm on your phone to finish.",
  requestError: "Could not start WhatsApp opt-in.",
  optOutButton: "Opt out of WhatsApp",
  optOutDone: "You are opted out of WhatsApp reminders.",
  optOutError: "Opt-out could not be saved.",
  privacy: "Reminders are sent only after you confirm on WhatsApp. Email reminders are unchanged.",
  backToSettings: "Back to account settings",
};

const ES: WhatsappSettingsCopy = {
  title: "Notificaciones por WhatsApp",
  subtitle: "Opte por recibir recordatorios de cuestionarios por WhatsApp.",
  intro:
    "Los mensajes solo incluyen un enlace para iniciar sesión, nunca respuestas ni documentos. Puede darse de baja aquí o respondiendo STOP en WhatsApp.",
  statusLabel: "Estado",
  statusNone: "Sin optar",
  statusPending: "Optar pendiente de aprobación en WhatsApp",
  statusOptedIn: "Optó por WhatsApp",
  statusOptedOut: "Dado de baja",
  phoneLabel: "Número móvil para WhatsApp",
  phoneHint: "Enviaremos una plantilla de Meta a este número. Use el botón del mensaje para confirmar.",
  phonePlaceholder: "+1 555 123 4567",
  requestButton: "Enviar mensaje de optar por WhatsApp",
  requestButtonPending: "Ya enviado — pendiente de aprobación",
  requestPending: "Revise WhatsApp y pulse el botón de confirmación en el mensaje.",
  requestSent: "Mensaje enviado. Confirme en su teléfono para finalizar.",
  requestError: "No se pudo iniciar el optar por WhatsApp.",
  optOutButton: "Darse de baja de WhatsApp",
  optOutDone: "Se dio de baja de los recordatorios por WhatsApp.",
  optOutError: "No se pudo guardar la baja.",
  privacy: "Los recordatorios por WhatsApp solo se envían después de confirmar. El correo no cambia.",
  backToSettings: "Volver a configuración de cuenta",
};

export function whatsappSettingsCopy(language: AppLanguage): WhatsappSettingsCopy {
  return pickLang(language, EN, ES);
}