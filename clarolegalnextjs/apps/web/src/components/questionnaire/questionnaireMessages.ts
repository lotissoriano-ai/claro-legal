import type { AppLanguage } from "@/lib/locale";
import { questionnaireValidationMessage } from "@/modules/m4-locale";

type Localized = { en?: string; es?: string };

type Question = { key: string; label: Localized; type: string };
type StepEntry = {
  kind: "step";
  instance_id: string | null;
  questions: Question[];
};
type GroupEntry = { kind: "group"; group: string; label: Localized };
type Entry = StepEntry | GroupEntry;

export function questionnaireMessage(code: string | null | undefined, language: AppLanguage = "en"): string | null {
  if (!code) return null;
  return questionnaireValidationMessage(code, language);
}

export function fieldKey(question: string, instance: string | null) {
  return `${question}|${instance ?? ""}`;
}

export function problemSummary(
  entry: Entry,
  problem: { key: string; code: string },
  pick: (value: Localized) => string,
  language: AppLanguage = "en",
): string {
  const detail = questionnaireMessage(problem.code, language);
  if (!detail) return questionnaireValidationMessage("UNKNOWN_QUESTION", language) ?? "";
  if (problem.key.startsWith("group|") && entry.kind === "group") {
    return `${pick(entry.label)} — ${detail}`;
  }
  if (entry.kind === "step") {
    const question = entry.questions.find((item) => fieldKey(item.key, entry.instance_id) === problem.key);
    if (question) {
      return `${pick(question.label)} — ${detail}`;
    }
  }
  return detail ?? "";
}

export function personNameIncomplete(value: unknown): boolean {
  if (!value || typeof value !== "object") return true;
  const parts = value as Record<string, string>;
  return !String(parts.first ?? "").trim() || !String(parts.last ?? "").trim();
}

export function addressIncomplete(value: unknown): boolean {
  if (!value || typeof value !== "object") return true;
  const parts = value as Record<string, string>;
  return (
    !String(parts.line1 ?? "").trim() ||
    !String(parts.city ?? "").trim() ||
    !String(parts.state ?? "").trim() ||
    !String(parts.postal_code ?? "").trim()
  );
}