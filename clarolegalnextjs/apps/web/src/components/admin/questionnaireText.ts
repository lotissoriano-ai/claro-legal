import type { Localized, RuleValue } from "@/lib/admin";

export type Language = "en" | "es";

const TYPE_LABELS: Record<string, string> = {
  short_text: "Short text",
  long_text: "Long text",
  person_name: "Name",
  email: "Email",
  phone: "Phone",
  date: "Date",
  integer: "Whole number",
  decimal: "Number",
  money_period: "Amount and how often",
  address: "Address",
  sensitive_id: "Sensitive identifier",
  yes_no: "Yes or no",
  single_choice: "One choice",
  multi_choice: "Several choices",
  lookup_choice: "Choice from a list",
  calculator_result: "Calculated result",
  info: "Note",
};

const COMPARISONS: Record<string, string> = {
  equals: "is",
  not_equals: "is not",
  in: "is one of",
  not_in: "is not one of",
  answered: "is answered",
  not_answered: "is not answered",
  gt: "is greater than",
  gte: "is at least",
  lt: "is less than",
  lte: "is at most",
  after: "is after",
  before: "is before",
};

export function languageOf(locale: string): Language {
  return locale === "es" ? "es" : "en";
}

/** The selected language, then the other language, then the fallback. */
export function textOf(value: Localized | undefined, language: Language, fallback = ""): string {
  if (!value) return fallback;
  const primary = value[language]?.trim();
  if (primary) return primary;
  const secondary = value[language === "en" ? "es" : "en"]?.trim();
  return secondary || fallback;
}

export function missingLanguage(value: Localized | undefined, language: Language): boolean {
  return !value?.[language]?.trim();
}

export function readableKey(key: string): string {
  return key.replaceAll("_", " ");
}

export function answerTypeLabel(code: string): string {
  return TYPE_LABELS[code] ?? readableKey(code);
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

function describe(rule: RuleValue): string {
  if (!isRecord(rule)) return "a saved condition";
  if (Array.isArray(rule.all)) return rule.all.map((part) => describe(part as RuleValue)).join(" and ");
  if (Array.isArray(rule.any)) return rule.any.map((part) => describe(part as RuleValue)).join(" or ");
  if (isRecord(rule.not as RuleValue)) return `not (${describe(rule.not as RuleValue)})`;
  if (typeof rule.count === "string") {
    const comparison = COMPARISONS[String(rule.op)] ?? String(rule.op);
    return `the number of ${readableKey(rule.count)} ${comparison} ${phrase(rule.value)}`;
  }
  if (typeof rule.answer === "string") {
    const comparison = COMPARISONS[String(rule.op)] ?? String(rule.op);
    if (rule.value === undefined) return `${readableKey(rule.answer)} ${comparison}`;
    return `${readableKey(rule.answer)} ${comparison} ${phrase(rule.value)}`;
  }
  return "a saved condition";
}

export function requiredSummary(rule: RuleValue): string {
  if (rule === null || rule === undefined || rule === false) return "Optional";
  if (rule === true) return "Required";
  if (isRecord(rule) && "always" in rule) return rule.always === true ? "Required" : "Optional";
  return clip(`Required when ${describe(rule)}`);
}

export function visibilitySummary(rule: RuleValue): string {
  if (rule === null || rule === undefined) return "Always shown";
  if (isRecord(rule) && "always" in rule) return rule.always === true ? "Always shown" : "Hidden";
  return clip(`Shown when ${describe(rule)}`);
}
