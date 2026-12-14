import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type SupportPublicCopy = {
  pageTitle: string;
  pageSubtitle: string;
  accessLink: string;
  topicLabel: string;
  topics: Record<string, string>;
  nameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  phoneHint: string;
  messageLabel: string;
  orderLabel: string;
  orderHint: string;
  matterLabel: string;
  callbackLabel: string;
  callbackNoteLabel: string;
  callbackNoteHint: string;
  submit: string;
  submitting: string;
  successTitle: string;
  successBody: (ref: string) => string;
  errorGeneric: string;
  validationTopic: string;
  validationEmail: string;
  validationMessage: string;
};

export type SupportAdminCopy = {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  colReceived: string;
  colReference: string;
  colContact: string;
  colTopic: string;
  colCallback: string;
  colSource: string;
  colStatus: string;
  colPreview: string;
  empty: string;
  emptySearch: string;
  callbackYes: string;
  callbackNo: string;
  statusOpen: string;
  statusClosed: string;
  topicLabels: Record<string, string>;
  sourceLabels: Record<string, string>;
};

const TOPICS_EN: Record<string, string> = {
  access: "Sign-in or access",
  questionnaire: "Questionnaire",
  documents: "Documents or downloads",
  billing: "Billing or order",
  other: "Other",
};

const TOPICS_ES: Record<string, string> = {
  access: "Acceso o inicio de sesión",
  questionnaire: "Cuestionario",
  documents: "Documentos o descargas",
  billing: "Facturación o pedido",
  other: "Otro",
};

const EN_PUBLIC: SupportPublicCopy = {
  pageTitle: "Contact support",
  pageSubtitle: "Send a message or request a callback. Include your checkout email or order number when access is involved.",
  accessLink: "Paid but can't get in?",
  topicLabel: "Topic",
  topics: TOPICS_EN,
  nameLabel: "Your name",
  emailLabel: "Email",
  phoneLabel: "Phone (optional)",
  phoneHint: "Required if you want us to call you back.",
  messageLabel: "How can we help?",
  orderLabel: "Order number (optional)",
  orderHint: "From your shop confirmation email.",
  matterLabel: "Case id (optional)",
  callbackLabel: "Request a phone callback",
  callbackNoteLabel: "Best time to call (optional)",
  callbackNoteHint: "Timezone and windows help us reach you.",
  submit: "Send request",
  submitting: "Sending…",
  successTitle: "Request received",
  successBody: (ref) => `Save this reference: ${ref}. We will respond by email.`,
  errorGeneric: "Your request could not be sent. Try again in a moment.",
  validationTopic: "Choose a topic.",
  validationEmail: "Enter a valid email.",
  validationMessage: "Enter at least 10 characters.",
};

const ES_PUBLIC: SupportPublicCopy = {
  ...EN_PUBLIC,
  pageTitle: "Contactar soporte",
  pageSubtitle:
    "Envíe un mensaje o solicite una llamada. Incluya el correo del pedido o el número de orden si el problema es de acceso.",
  accessLink: "¿Pagó y no puede entrar?",
  topicLabel: "Tema",
  topics: TOPICS_ES,
  nameLabel: "Su nombre",
  emailLabel: "Correo electrónico",
  phoneLabel: "Teléfono (opcional)",
  phoneHint: "Necesario si desea que le devolvamos la llamada.",
  messageLabel: "¿En qué podemos ayudarle?",
  orderLabel: "Número de pedido (opcional)",
  orderHint: "Del correo de confirmación de la tienda.",
  matterLabel: "Id. del caso (opcional)",
  callbackLabel: "Solicitar llamada telefónica",
  callbackNoteLabel: "Mejor horario para llamar (opcional)",
  callbackNoteHint: "Indique zona horaria y franjas útiles.",
  submit: "Enviar solicitud",
  submitting: "Enviando…",
  successTitle: "Solicitud recibida",
  successBody: (ref) => `Guarde esta referencia: ${ref}. Responderemos por correo.`,
  errorGeneric: "No se pudo enviar la solicitud. Inténtelo de nuevo.",
  validationTopic: "Elija un tema.",
  validationEmail: "Ingrese un correo válido.",
  validationMessage: "Escriba al menos 10 caracteres.",
};

const EN_ADMIN: SupportAdminCopy = {
  title: "Support requests",
  subtitle: "Callback and help requests submitted from the Claro app.",
  searchPlaceholder: "Reference, name, or email",
  colReceived: "Received",
  colReference: "Reference",
  colContact: "Contact",
  colTopic: "Topic",
  colCallback: "Callback",
  colSource: "Source",
  colStatus: "Status",
  colPreview: "Message",
  empty: "No support requests yet.",
  emptySearch: "No requests match this search.",
  callbackYes: "Requested",
  callbackNo: "—",
  statusOpen: "Open",
  statusClosed: "Closed",
  topicLabels: TOPICS_EN,
  sourceLabels: { public: "Public", client: "Client portal", firm: "Firm portal" },
};

const ES_ADMIN: SupportAdminCopy = {
  ...EN_ADMIN,
  title: "Solicitudes de soporte",
  subtitle: "Mensajes y devoluciones de llamada desde la aplicación Claro.",
  searchPlaceholder: "Referencia, nombre o correo",
  colReceived: "Recibido",
  colReference: "Referencia",
  colContact: "Contacto",
  colTopic: "Tema",
  colCallback: "Llamada",
  colSource: "Origen",
  colStatus: "Estado",
  colPreview: "Mensaje",
  empty: "Aún no hay solicitudes.",
  emptySearch: "Ninguna solicitud coincide.",
  callbackYes: "Solicitada",
  topicLabels: TOPICS_ES,
  sourceLabels: { public: "Público", client: "Portal cliente", firm: "Portal bufete" },
};

export function supportPublicCopy(language: AppLanguage): SupportPublicCopy {
  return pickLang(language, EN_PUBLIC, ES_PUBLIC);
}

export function supportAdminCopy(language: AppLanguage): SupportAdminCopy {
  return pickLang(language, EN_ADMIN, ES_ADMIN);
}