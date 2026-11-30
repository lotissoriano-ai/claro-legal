import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type QuestionnaireShellCopy = {
  titleSuffix: string;
  pageTitle: (clientLabel: string) => string;
  customerSubtitle: string;
  firmSubtitle: (firmName: string) => string;
};

const EN: QuestionnaireShellCopy = {
  titleSuffix: "questionnaire",
  pageTitle: (clientLabel) => `${clientLabel} — questionnaire`,
  customerSubtitle: "Answers save as you go. You can leave and pick up where you stopped.",
  firmSubtitle: (firmName) => `${firmName} is completing this client's questionnaire.`,
};

const ES: QuestionnaireShellCopy = {
  titleSuffix: "cuestionario",
  pageTitle: (clientLabel) => `${clientLabel} — cuestionario`,
  customerSubtitle: "Las respuestas se guardan al avanzar. Puede salir y continuar después.",
  firmSubtitle: (firmName) => `${firmName} completa el cuestionario de este cliente.`,
};

export function questionnaireShellCopy(language: AppLanguage): QuestionnaireShellCopy {
  return pickLang(language, EN, ES);
}