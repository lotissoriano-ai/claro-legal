import { useCallback } from "react";
import { questionnaireUi } from "@/i18n/questionnaireUi";
import { languageOf } from "@/lib/locale";
import { questionnaireValidationMessage } from "@/modules/m4-locale";
import { questionnaireNotices } from "@/i18n/questionnaireNotices";
import { useDisplayLocaleContext } from "./DisplayLocaleContext";

export type Localized = { en?: string; es?: string };

/** Display-only i18n for questionnaire — answers stay locale-neutral. */
export function useQuestionnaireDisplay(pathLocale: string) {
  const displayCtx = useDisplayLocaleContext();
  const lang =
    displayCtx?.mode === "display-only" ? displayCtx.displayLocale : languageOf(pathLocale);
  const ui = questionnaireUi(lang);
  const notices = questionnaireNotices(lang);
  const pick = useCallback(
    (text: Localized | null | undefined) => (text ? (text[lang] ?? text.en ?? "") : ""),
    [lang],
  );
  const message = useCallback(
    (code: string | null | undefined) => questionnaireValidationMessage(code, lang),
    [lang],
  );
  return { lang, ui, notices, pick, message };
}