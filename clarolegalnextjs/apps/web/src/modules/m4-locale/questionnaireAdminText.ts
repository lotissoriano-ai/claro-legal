/**
 * Admin questionnaire display helpers — copy from `adminQuestionnaireCopy` only.
 * Import rule/type helpers from `@/modules/m4-locale`, not from `@/components/admin/questionnaireText`.
 */

import type { RuleValue } from "@/lib/admin";
import type { Localized } from "@/lib/admin";
import { adminQuestionnaireCopy } from "./copy/adminQuestionnaire";

export type QuestionnaireAdminLanguage = "en" | "es";

export function languageOf(locale: string): QuestionnaireAdminLanguage {
  return locale === "es" ? "es" : "en";
}

export function textOf(value: Localized | undefined, language: QuestionnaireAdminLanguage, fallback = ""): string {
  if (!value) return fallback;
  const primary = value[language]?.trim();
  if (primary) return primary;
  const secondary = value[language === "en" ? "es" : "en"]?.trim();
  return secondary || fallback;
}

export function missingLanguage(value: Localized | undefined, language: QuestionnaireAdminLanguage): boolean {
  return !value?.[language]?.trim();
}

export function readableKey(key: string): string {
  return key.replaceAll("_", " ");
}

export function answerTypeLabel(code: string, language: QuestionnaireAdminLanguage = "en"): string {
  const c = adminQuestionnaireCopy(language);
  return c.answerTypes[code] ?? readableKey(code);
}

function isRecord(value: RuleValue): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clip(text: string): string {
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

function phrase(value: unknown): string {
  if (Array.isArray(value)) return value.map((item) => String(item).replaceAll("_", " ")).join(", ");
  if (typeof value === "string") return value.replaceAll("_", " ");
  return String(value);
}

function describe(rule: RuleValue, language: QuestionnaireAdminLanguage): string {
  const c = adminQuestionnaireCopy(language).rules;
  const comparisons = adminQuestionnaireCopy(language).comparisons;
  if (!isRecord(rule)) return c.savedCondition;
  if (Array.isArray(rule.all)) return rule.all.map((part) => describe(part as RuleValue, language)).join(c.andJoin);
  if (Array.isArray(rule.any)) return rule.any.map((part) => describe(part as RuleValue, language)).join(c.orJoin);
  if (isRecord(rule.not as RuleValue)) return c.notPrefix(describe(rule.not as RuleValue, language));
  if (typeof rule.count === "string") {
    const comparison = comparisons[String(rule.op)] ?? String(rule.op);
    return c.countWhen(readableKey(rule.count), comparison, phrase(rule.value));
  }
  if (typeof rule.answer === "string") {
    const comparison = comparisons[String(rule.op)] ?? String(rule.op);
    if (rule.value === undefined) return c.answerWhen(readableKey(rule.answer), comparison);
    return c.answerWhen(readableKey(rule.answer), comparison, phrase(rule.value));
  }
  return c.savedCondition;
}

export function requiredSummary(rule: RuleValue, language: QuestionnaireAdminLanguage = "en"): string {
  const c = adminQuestionnaireCopy(language).rules;
  if (rule === null || rule === undefined || rule === false) return c.optional;
  if (rule === true) return c.required;
  if (isRecord(rule) && "always" in rule) return rule.always === true ? c.required : c.optional;
  return clip(c.requiredWhen(describe(rule, language)));
}

export function visibilitySummary(rule: RuleValue, language: QuestionnaireAdminLanguage = "en"): string {
  const c = adminQuestionnaireCopy(language).rules;
  if (rule === null || rule === undefined) return c.alwaysShown;
  if (isRecord(rule) && "always" in rule) return rule.always === true ? c.alwaysShown : c.hidden;
  return clip(c.shownWhen(describe(rule, language)));
}

export function formatAnswerValue(type: string, value: unknown, language: QuestionnaireAdminLanguage = "en"): string {
  const d = adminQuestionnaireCopy(language).answerDisplay;
  if (value === null || value === undefined) return d.empty;
  if (type === "info") return "";
  if (typeof value === "object" && value !== null && "is_set" in (value as Record<string, unknown>)) {
    return (value as { is_set?: boolean }).is_set ? d.valueOnFile : d.empty;
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(", ");
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const parts = Object.entries(record)
      .filter(([, part]) => part !== null && part !== undefined && String(part).trim() !== "")
      .map(([name, part]) => `${name}: ${part}`);
    return parts.length ? parts.join(" · ") : d.empty;
  }
  return String(value);
}

export function answerTypeName(type: string, language: QuestionnaireAdminLanguage = "en"): string {
  return answerTypeLabel(type, language);
}