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
  closed: "bad",
  failed: "bad",
  succeeded: "ok",
  queued: "warn",
  processing: "warn",
  ignored_setup: "muted",
};

export function statusText(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function StatusPill({ value, locale }: { value: string; locale?: string }) {
  const label = locale ? adminStatusLabel(value, languageOf(locale)) : statusText(value);
  return <span className={`status-pill status-pill--${TONE[value] ?? "muted"}`}>{label}</span>;
}
