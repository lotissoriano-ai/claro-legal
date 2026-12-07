import type { AppLanguage } from "@/lib/locale";
import { matterStatusLabel } from "./matterDisplay";
import { adminPortalCopy } from "./adminPortal";

const MATTER_LIFECYCLE = new Set(["draft", "in_progress", "review_ready", "generating", "complete"]);

export function adminStatusLabel(value: string, language: AppLanguage): string {
  if (MATTER_LIFECYCLE.has(value)) {
    return matterStatusLabel(value, language);
  }
  const labels = adminPortalCopy(language).statusLabels;
  if (labels[value]) {
    return labels[value];
  }
  const normalized = value.replaceAll("_", " ");
  return normalized;
}