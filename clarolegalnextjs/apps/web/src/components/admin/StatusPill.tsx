import { adminStatusLabel } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";

const TONE: Record<string, string> = {
  active: "ok",
  approved: "ok",
  published: "ok",
  complete: "ok",
  activated: "ok",
  suspended: "warn",
  pending: "warn",
  in_progress: "warn",
  review_ready: "warn",
  generating: "warn",
  draft: "muted",
  retired: "muted",
  revoked: "bad",
  closed: "muted",
  open: "warn",
  failed: "bad",
  succeeded: "ok",
  queued: "warn",
  processing: "warn",
  ignored_setup: "muted",
};

export function statusText(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function StatusPill({
  value,
  locale,
  percent,
}: {
  value: string;
  locale?: string;
  /** Questionnaire progress; shown only for in_progress cases. */
  percent?: number | null;
}) {
  const label = locale ? adminStatusLabel(value, languageOf(locale)) : statusText(value);
  const progress = value === "in_progress" && typeof percent === "number" ? ` · ${percent}%` : "";
  return <span className={`status-pill status-pill--${TONE[value] ?? "muted"}`}>{label}{progress}</span>;
}
