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
