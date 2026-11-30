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
  "draft.question_copy_updated": "Label and help edited",
  "draft.questions_reordered": "Questions reordered",
  "draft.discarded": "Draft discarded",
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
  "draft.question_copy_updated": "Etiqueta y ayuda editadas",
  "draft.questions_reordered": "Preguntas reordenadas",
  "draft.discarded": "Borrador descartado",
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