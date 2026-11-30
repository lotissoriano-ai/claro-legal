import {
  answerTypeLabel,
  formatAnswerValue as formatAnswerValueLocalized,
  answerTypeName as answerTypeNameLocalized,
  languageOf,
} from "@/modules/m4-locale/questionnaireAdminText";

type Localized = { en?: string; es?: string };

export function answerLabel(label: Localized | null | undefined, key: string, locale: string) {
  if (!label) return key;
  const lang = languageOf(locale);
  const text = lang === "es" ? label.es ?? label.en : label.en ?? label.es;
  return text?.trim() || key;
}

export function formatAnswerValue(type: string, value: unknown, locale: string = "en") {
  return formatAnswerValueLocalized(type, value, languageOf(locale));
}

export function answerTypeName(type: string, locale: string = "en") {
  return answerTypeNameLocalized(type, languageOf(locale));
}

export { answerTypeLabel };