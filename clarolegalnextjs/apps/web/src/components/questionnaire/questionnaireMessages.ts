type Localized = { en?: string; es?: string };

type Question = { key: string; label: Localized; type: string };
type StepEntry = {
  kind: "step";
  instance_id: string | null;
  questions: Question[];
};
type GroupEntry = { kind: "group"; group: string; label: Localized };
type Entry = StepEntry | GroupEntry;

export const QUESTIONNAIRE_MESSAGES: Record<string, string> = {
  REQUIRED: "Please complete this field.",
  TOO_LONG: "Shorten this answer.",
  TOO_SHORT: "Add a little more detail.",
  INVALID_EMAIL: "Enter an email address like name@example.com.",
  INVALID_PHONE: "Enter a phone number with 7 to 15 digits.",
  INVALID_IDENTIFIER: "Use 4 to 32 letters, numbers, or dashes.",
  NAME_INCOMPLETE: "Enter at least a first and last name.",
  ADDRESS_INCOMPLETE: "Enter the street, city, state, and ZIP code.",
  OPTION_NOT_AVAILABLE: "This choice no longer applies. Please choose again.",
  TOO_FEW_CHOICES: "Select more options.",
  TOO_MANY_CHOICES: "Select fewer options.",
  INVALID_DATE: "Enter a valid date.",
  DATE_TOO_LATE: "This date is too late.",
  DATE_TOO_EARLY: "This date is too early.",
  DATE_NOT_AFTER_REFERENCE: "This date must be after the earlier date you entered.",
  DATE_NOT_BEFORE_REFERENCE: "This date must be before the related date.",
  INVALID_PERIOD: "Choose how often this applies.",
  INVALID_NUMBER: "Enter a number.",
  NOT_WHOLE_NUMBER: "Enter a whole number.",
  BELOW_MINIMUM: "This number is too small.",
  ABOVE_MAXIMUM: "This number is too large.",
  BELOW_REFERENCE: "This number is lower than allowed by an earlier answer.",
  ABOVE_REFERENCE: "This number is higher than allowed by an earlier answer.",
  MIN_ITEMS: "Add at least one item before continuing.",
  UNKNOWN_QUESTION: "This question is not on the saved questionnaire version. Reload the page or contact support.",
  NOT_ANSWERABLE: "This field cannot be answered.",
};

export function questionnaireMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return QUESTIONNAIRE_MESSAGES[code] ?? "Please review this answer.";
}

export function fieldKey(question: string, instance: string | null) {
  return `${question}|${instance ?? ""}`;
}

export function problemSummary(
  entry: Entry,
  problem: { key: string; code: string },
  pick: (value: Localized) => string,
): string {
  const detail = questionnaireMessage(problem.code);
  if (!detail) return "Please review this answer.";
  if (problem.key.startsWith("group|") && entry.kind === "group") {
    return `${pick(entry.label)} — ${detail}`;
  }
  if (entry.kind === "step") {
    const question = entry.questions.find((item) => fieldKey(item.key, entry.instance_id) === problem.key);
    if (question) {
      return `${pick(question.label)} — ${detail}`;
    }
  }
  return detail;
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
