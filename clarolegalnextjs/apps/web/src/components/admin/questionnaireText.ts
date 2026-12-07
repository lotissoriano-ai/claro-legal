/**
 * @deprecated Import helpers from `@/modules/m4-locale`. Form-mapping helpers remain here until moved.
 */
import type { Localized, RuleValue } from "@/lib/adminTypes";
import {
  questionnaireAdminLanguageOf,
  questionnaireAdminTextOf,
  questionnaireAdminMissingLanguage,
  questionnaireReadableKey,
  questionnaireAnswerTypeLabel,
  questionnaireRequiredSummary,
  questionnaireVisibilitySummary,
  type QuestionnaireAdminLanguage,
} from "@/modules/m4-locale";

export type Language = QuestionnaireAdminLanguage;

export const languageOf = questionnaireAdminLanguageOf;
export const textOf = questionnaireAdminTextOf;
export const missingLanguage = questionnaireAdminMissingLanguage;
export const readableKey = questionnaireReadableKey;

export function answerTypeLabel(code: string, language: Language = "en"): string {
  return questionnaireAnswerTypeLabel(code, language);
}

export function requiredSummary(rule: RuleValue, language: Language = "en"): string {
  return questionnaireRequiredSummary(rule, language);
}

export function visibilitySummary(rule: RuleValue, language: Language = "en"): string {
  return questionnaireVisibilitySummary(rule, language);
}

export function questionHasBranching(visibility: RuleValue): boolean {
  if (visibility == null || visibility === false) return false;
  if (typeof visibility === "object" && !Array.isArray(visibility) && "always" in (visibility as object)) {
    return (visibility as { always?: boolean }).always !== true;
  }
  return true;
}