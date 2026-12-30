import type { AppLanguage } from "@/lib/locale";
import { customerPortalCopy } from "./customerPortal";

export function matterStatusLabel(status: string, language: AppLanguage): string {
  const table = customerPortalCopy(language).status;
  return table[status] ?? status.replaceAll("_", " ");
}

export function questionnaireCta(status: string, language: AppLanguage): string {
  const c = customerPortalCopy(language).actions;
  if (status === "draft") return c.startQuestionnaire;
  if (status === "in_progress") return c.continueQuestionnaire;
  if (status === "review_ready") return c.reviewQuestionnaire;
  if (status === "complete") return language === "es" ? "Descargar PDF" : "Download PDFs";
  return c.openQuestionnaire;
}

export function caseKindLabel(matterTypeCode: string, language: AppLanguage): string {
  const kinds = customerPortalCopy(language).caseKinds;
  return kinds[matterTypeCode] ?? matterTypeCode;
}