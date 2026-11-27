import type { AppLanguage } from "@/lib/locale";
import {
  auditActionLabel as m4AuditActionLabel,
  auditFormatTime as m4AuditFormatTime,
  auditRecordLabel as m4AuditRecordLabel,
} from "@/modules/m4-locale";

/** @deprecated Prefer auditActionLabel(action, language) from `@/modules/m4-locale`. */
export function actionLabel(action: string, language: AppLanguage = "en"): string {
  return m4AuditActionLabel(action, language);
}

/** @deprecated Prefer auditRecordLabel(target, language) from `@/modules/m4-locale`. */
export function recordLabel(targetType: string, language: AppLanguage = "en"): string {
  return m4AuditRecordLabel(targetType, language);
}

export function formatTime(iso: string, language: AppLanguage = "en"): string {
  return m4AuditFormatTime(iso, language);
}