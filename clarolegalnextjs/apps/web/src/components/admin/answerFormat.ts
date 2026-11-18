import { answerTypeLabel } from "@/components/admin/questionnaireText";

type Localized = { en?: string; es?: string };

export function answerLabel(label: Localized | null | undefined, key: string, locale: string) {
  if (!label) return key;
  const text = locale === "es" ? label.es ?? label.en : label.en ?? label.es;
  return text?.trim() || key;
}

export function formatAnswerValue(type: string, value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (type === "info") return "";
  if (typeof value === "object" && value !== null && "is_set" in (value as Record<string, unknown>)) {
    return (value as { is_set?: boolean }).is_set ? "Value on file" : "—";
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(", ");
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const parts = Object.entries(record)
      .filter(([, part]) => part !== null && part !== undefined && String(part).trim() !== "")
      .map(([name, part]) => `${name}: ${part}`);
    return parts.length ? parts.join(" · ") : "—";
  }
  return String(value);
}

export function answerTypeName(type: string) {
  return answerTypeLabel(type);
}