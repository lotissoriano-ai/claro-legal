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

export type FormCoverageOption = {
  value: string;
  letter?: string;
  label_en?: string;
};

export type FormCoverageRow = {
  prompt?: string;
  screenshot?: string | null;
  answer_type?: string;
  options?: FormCoverageOption[];
  form_numbers?: string[];
  depends_on_keys?: string[];
  classification_tiers?: string[];
  screenshot_only?: boolean;
};

export function formMappingSummary(coverage: FormCoverageRow | undefined): string {
  if (!coverage) return "";
  const parts: string[] = [];
  const forms = (coverage.form_numbers ?? []).filter(Boolean);
  if (forms.length) parts.push(`Forms: ${forms.join(", ")}`);
  if (coverage.screenshot) parts.push(`Shot: ${coverage.screenshot}`);
  const deps = coverage.depends_on_keys ?? [];
  if (deps.length) parts.push(`Workbook deps: ${deps.map(readableKey).join(", ")}`);
  const choices = coverage.options ?? [];
  if (choices.length) {
    const preview = choices
      .map((c) => `${c.letter ?? c.value}: ${c.label_en ?? c.value}`)
      .slice(0, 2)
      .join("; ");
    parts.push(`Choices (${choices.length}): ${preview}${choices.length > 2 ? "…" : ""}`);
  }
  return parts.join(" · ");
}

export function questionHasBranching(
  visibility: RuleValue,
  coverage: FormCoverageRow | undefined,
): boolean {
  if (visibility != null && visibility !== false) {
    if (typeof visibility === "object" && !Array.isArray(visibility) && "always" in (visibility as object)) {
      return (visibility as { always?: boolean }).always !== true;
    }
    return true;
  }
  return (coverage?.depends_on_keys?.length ?? 0) > 0;
}