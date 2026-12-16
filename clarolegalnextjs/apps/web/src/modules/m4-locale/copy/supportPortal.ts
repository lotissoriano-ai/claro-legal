import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type SupportPublicCopy = {
  pageTitle: string;
  topicLabel: string;
  topics: Record<string, string>;
  nameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  messageLabel: string;
  orderLabel: string;
  orderPlaceholder: string;
  optionalSectionTitle: string;
  optionalPlaceholder: string;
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
  validationName: string;
  validationEmail: string;
  validationMessage: string;
  validationPhone: string;
  validationMatterId: string;
  validationFormIntro: string;
  backHome: string;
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
  colActions: string;
  empty: string;
  emptySearch: string;
  callbackYes: string;
  callbackNo: string;
  statusOpen: string;
  statusClosed: string;
  statusFilterAll: string;
  statusFilterOpen: string;
  statusFilterClosed: string;
  viewDetail: string;
  detailTitle: string;
  detailSectionRequest: string;
  detailSectionContact: string;
  contactNameLabel: string;
  fullMessage: string;
  phoneLabel: string;
  emailLabel: string;
  orderLabel: string;
  matterLabel: string;
  updatedLabel: string;
  markClosed: string;
  reopen: string;
  completeHint: string;
  saving: string;
  loadingDetail: string;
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
  topicLabel: "Topic",
  topics: TOPICS_EN,
  nameLabel: "Name",
  emailLabel: "Email",
  phoneLabel: "Phone",
  messageLabel: "Message",
  optionalSectionTitle: "Reference details",
  optionalPlaceholder: "Optional",
  orderLabel: "Order number",
  orderPlaceholder: "From your order confirmation",
  matterLabel: "Ticket ID",
  callbackLabel: "Request a callback",
  callbackNoteLabel: "Preferred call time",
  callbackNoteHint: "Optional — include your time zone.",
  submit: "Send request",
  submitting: "Sending…",
  successTitle: "Request received",
  successBody: (ref) => `Save this reference: ${ref}. We will respond by email.`,
  errorGeneric: "Your request could not be sent. Try again in a moment.",
  validationTopic: "Choose a topic.",
  validationName: "Enter your name.",
  validationEmail: "Enter a valid email address.",
  validationMessage: "Your message must be at least 10 characters.",
  validationPhone: "Enter a phone number when you request a callback.",
  validationMatterId: "Ticket ID is not valid. Leave it blank or use the ID from your confirmation email.",
  validationFormIntro: "Please correct the fields marked below.",
  backHome: "Back to home",
};

const ES_PUBLIC: SupportPublicCopy = {
  ...EN_PUBLIC,
  pageTitle: "Contactar soporte",
  topicLabel: "Tema",
  topics: TOPICS_ES,
  nameLabel: "Nombre",
  emailLabel: "Correo electrónico",
  phoneLabel: "Teléfono",
  messageLabel: "Mensaje",
  optionalSectionTitle: "Datos de referencia",
  optionalPlaceholder: "Opcional",
  orderLabel: "Número de pedido",
  orderPlaceholder: "Del correo de confirmación",
  matterLabel: "Id. de ticket",
  callbackLabel: "Solicitar devolución de llamada",
  callbackNoteLabel: "Horario preferido",
  callbackNoteHint: "Opcional — indique su zona horaria.",
  submit: "Enviar solicitud",
  submitting: "Enviando…",
  successTitle: "Solicitud recibida",
  successBody: (ref) => `Guarde esta referencia: ${ref}. Responderemos por correo.`,
  errorGeneric: "No se pudo enviar la solicitud. Inténtelo de nuevo.",
  validationTopic: "Elija un tema.",
  validationName: "Ingrese su nombre.",
  validationEmail: "Ingrese un correo electrónico válido.",
  validationMessage: "El mensaje debe tener al menos 10 caracteres.",
  validationPhone: "Ingrese un teléfono si solicita una devolución de llamada.",
  validationMatterId: "El id. de ticket no es válido. Déjelo vacío o use el id. de su correo de confirmación.",
  validationFormIntro: "Corrija los campos marcados a continuación.",
  backHome: "Volver al inicio",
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
  colActions: "Actions",
  empty: "No support requests yet.",
  emptySearch: "No requests match this search.",
  callbackYes: "Requested",
  callbackNo: "—",
  statusOpen: "Open",
  statusClosed: "Closed",
  statusFilterAll: "All statuses",
  statusFilterOpen: "Open only",
  statusFilterClosed: "Closed only",
  viewDetail: "View details",
  detailTitle: "Support request",
  detailSectionRequest: "Request",
  detailSectionContact: "Contact",
  contactNameLabel: "Name",
  fullMessage: "Message",
  phoneLabel: "Phone",
  emailLabel: "Email",
  orderLabel: "Order reference",
  matterLabel: "Linked case",
  updatedLabel: "Last updated",
  markClosed: "Mark ticket closed",
  reopen: "Reopen ticket",
  completeHint: "Close after you have responded by email or phone. The customer keeps their reference code.",
  saving: "Saving…",
  loadingDetail: "Loading…",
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
  colActions: "Acciones",
  empty: "Aún no hay solicitudes.",
  emptySearch: "Ninguna solicitud coincide.",
  callbackYes: "Solicitada",
  statusFilterAll: "Todos los estados",
  statusFilterOpen: "Solo abiertas",
  statusFilterClosed: "Solo cerradas",
  viewDetail: "Ver detalles",
  detailTitle: "Solicitud de soporte",
  detailSectionRequest: "Solicitud",
  detailSectionContact: "Contacto",
  contactNameLabel: "Nombre",
  fullMessage: "Mensaje",
  phoneLabel: "Teléfono",
  emailLabel: "Correo",
  orderLabel: "Referencia de pedido",
  matterLabel: "Caso vinculado",
  updatedLabel: "Última actualización",
  markClosed: "Marcar ticket cerrado",
  reopen: "Reabrir ticket",
  completeHint: "Cierre después de responder por correo o teléfono. El cliente conserva su código de referencia.",
  saving: "Guardando…",
  loadingDetail: "Cargando…",
  topicLabels: TOPICS_ES,
  sourceLabels: { public: "Público", client: "Portal cliente", firm: "Portal bufete" },
};

export function supportPublicCopy(language: AppLanguage): SupportPublicCopy {
  return pickLang(language, EN_PUBLIC, ES_PUBLIC);
}

export function supportAdminCopy(language: AppLanguage): SupportAdminCopy {
  return pickLang(language, EN_ADMIN, ES_ADMIN);
}