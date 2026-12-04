import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

const ACTION_EN: Record<string, string> = {
  "staff.role_granted": "Staff role granted",
  "staff.role_revoked": "Staff role removed",
  "entitlement.adjusted": "Entitlement adjusted",
  "membership.revoked": "Firm membership removed",
  "membership.reinstated": "Firm membership restored",
  "membership.role_changed": "Firm membership role changed",
  "firm.suspended": "Firm suspended",
  "firm.reactivated": "Firm reactivated",
  "user.suspended": "Account suspended",
  "user.reactivated": "Account reactivated",
  "user.sessions_revoked": "Sign-in sessions ended",
  "user.password_reset_instructions": "Password reset sent",
  "user.created": "Account created",
  "questionnaire.published": "Questionnaire version published",
  "questionnaire_draft.created": "Draft created",
  "draft.question_added": "Question added",
  "draft.question_updated": "Question edited",
  "draft.question_removed": "Question removed",
  "draft.question_copy_updated": "Label and help edited",
  "draft.questions_reordered": "Questions reordered",
  "draft.title_updated": "Questionnaire name updated",
  "draft.discarded": "Draft discarded",
  "entitlement.granted": "Entitlement granted",
  "commerce.entitlement_granted": "Entitlement granted",
  "customer_approval.granted": "Approved for customers",
  "customer_approval.withdrawn": "Customer approval withdrawn",
  "test_matter.designated": "Test matter designated",
  "test_matter.bound": "Test matter bound to version",
  "answer.viewed": "Answers viewed",
  "answer.revealed": "Sensitive answer revealed",
};

const ACTION_ES: Record<string, string> = {
  "staff.role_granted": "Rol del personal otorgado",
  "staff.role_revoked": "Rol del personal quitado",
  "entitlement.adjusted": "Acceso ajustado",
  "membership.revoked": "Membresía de despacho revocada",
  "membership.reinstated": "Membresía de despacho restaurada",
  "membership.role_changed": "Rol de membresía cambiado",
  "firm.suspended": "Despacho suspendido",
  "firm.reactivated": "Despacho reactivado",
  "user.suspended": "Cuenta suspendida",
  "user.reactivated": "Cuenta reactivada",
  "user.sessions_revoked": "Sesiones cerradas",
  "user.password_reset_instructions": "Restablecimiento de contraseña enviado",
  "user.created": "Cuenta creada",
  "questionnaire.published": "Versión de cuestionario publicada",
  "questionnaire_draft.created": "Borrador creado",
  "draft.question_added": "Pregunta agregada",
  "draft.question_updated": "Pregunta editada",
  "draft.question_removed": "Pregunta eliminada",
  "draft.question_copy_updated": "Etiqueta y ayuda editadas",
  "draft.questions_reordered": "Preguntas reordenadas",
  "draft.title_updated": "Nombre del cuestionario actualizado",
  "draft.discarded": "Borrador descartado",
  "entitlement.granted": "Acceso otorgado",
  "commerce.entitlement_granted": "Acceso otorgado",
  "customer_approval.granted": "Aprobado para clientes",
  "customer_approval.withdrawn": "Aprobación de clientes retirada",
  "test_matter.designated": "Caso de prueba designado",
  "test_matter.bound": "Caso de prueba vinculado a versión",
  "answer.viewed": "Respuestas consultadas",
  "answer.revealed": "Respuesta sensible revelada",
};

const RECORD_EN: Record<string, string> = {
  app_user: "Account",
  firm: "Firm",
  firm_membership: "Firm membership",
  entitlement: "Entitlement",
  staff_role_grant: "Staff role",
  questionnaire_version: "Questionnaire version",
  questionnaire_draft: "Questionnaire draft",
  matter: "Matter",
  matter_answer: "Answer",
};

const RECORD_ES: Record<string, string> = {
  app_user: "Cuenta",
  firm: "Despacho",
  firm_membership: "Membresía de despacho",
  entitlement: "Acceso",
  staff_role_grant: "Rol del personal",
  questionnaire_version: "Versión de cuestionario",
  questionnaire_draft: "Borrador de cuestionario",
  matter: "Caso",
  matter_answer: "Respuesta",
};

function fallbackWords(value: string): string {
  const words = value.replace(/[._]/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function auditActionLabel(action: string, language: AppLanguage): string {
  const table = pickLang(language, ACTION_EN, ACTION_ES);
  return table[action] ?? fallbackWords(action);
}

export function auditRecordLabel(targetType: string, language: AppLanguage): string {
  const table = pickLang(language, RECORD_EN, RECORD_ES);
  return table[targetType] ?? fallbackWords(targetType);
}

/** UTC calendar date for admin tables (entitlements expiry, etc.). */
export function formatPortalUtcDate(iso: string, language: AppLanguage): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const tag = language === "es" ? "es-ES" : "en-GB";
  return new Intl.DateTimeFormat(tag, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

const REASON_EN: Record<string, string> = {
  "Carried forward when a new questionnaire version was published.":
    "Carried forward when a new questionnaire version was published.",
  "A newer published version replaced this open draft.":
    "A newer published version replaced this open draft.",
  "Customer approval is carried forward when a new version is published.":
    "Customer approval is carried forward when a new version is published.",
};

const REASON_ES: Record<string, string> = {
  "Carried forward when a new questionnaire version was published.":
    "Se conservó al publicar una nueva versión del cuestionario.",
  "A newer published version replaced this open draft.":
    "Una versión publicada más reciente reemplazó este borrador abierto.",
  "Customer approval is carried forward when a new version is published.":
    "La aprobación para clientes se conserva al publicar una nueva versión.",
};

export function auditReasonLabel(reason: string, language: AppLanguage): string {
  const trimmed = reason.trim();
  if (!trimmed) return reason;
  const table = pickLang(language, REASON_EN, REASON_ES);
  return table[trimmed] ?? trimmed;
}

export function auditFormatTime(iso: string, language: AppLanguage): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const tag = language === "es" ? "es-ES" : "en-GB";
  return new Intl.DateTimeFormat(tag, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(date);
}