import type { AppLanguage } from "@/lib/locale";

type UiCopy = {
  progressRequired: (answered: number, total: number, version: number) => string;
  save: {
    idleUnsaved: string;
    saving: string;
    saved: string;
    retrying: string;
    failed: string;
    retryNow: string;
  };
  welcomeBack: string;
  continueWhere: string;
  dismiss: string;
  startQuestionnaire: string;
  questionnaireComplete: string;
  answersNeeded: string;
  languageLabel: string;
  periods: Record<string, string>;
  nameParts: Record<string, string>;
  addressParts: Record<string, string>;
};

const EN: UiCopy = {
  progressRequired: (a, t, v) => `${a} of ${t} required answers · version ${v}`,
  save: {
    idleUnsaved: "Unsaved changes",
    saving: "Saving…",
    saved: "All changes saved",
    retrying: "Connection problem — retrying…",
    failed: "Not saved",
    retryNow: "Retry now",
  },
  welcomeBack: "Welcome back",
  continueWhere: "Continue where you left off:",
  dismiss: "Dismiss",
  startQuestionnaire: "Start questionnaire",
  questionnaireComplete: "Questionnaire complete",
  answersNeeded: "Some answers are still needed",
  languageLabel: "Language",
  periods: {
    weekly: "Weekly",
    every_two_weeks: "Every two weeks",
    twice_monthly: "Twice a month",
    monthly: "Monthly",
    yearly: "Yearly",
  },
  nameParts: { first: "First", middle: "Middle", last: "Last" },
  addressParts: {
    line1: "Street address",
    line2: "Apartment, suite (optional)",
    city: "City",
    state: "State",
    postal_code: "ZIP code",
  },
};

const ES: UiCopy = {
  progressRequired: (a, t, v) => `${a} de ${t} respuestas obligatorias · versión ${v}`,
  save: {
    idleUnsaved: "Cambios sin guardar",
    saving: "Guardando…",
    saved: "Cambios guardados",
    retrying: "Problema de conexión — reintentando…",
    failed: "No guardado",
    retryNow: "Reintentar ahora",
  },
  welcomeBack: "Bienvenido de nuevo",
  continueWhere: "Continúe donde lo dejó:",
  dismiss: "Cerrar",
  startQuestionnaire: "Comenzar cuestionario",
  questionnaireComplete: "Cuestionario completo",
  answersNeeded: "Aún faltan algunas respuestas",
  languageLabel: "Idioma",
  periods: {
    weekly: "Semanal",
    every_two_weeks: "Cada dos semanas",
    twice_monthly: "Dos veces al mes",
    monthly: "Mensual",
    yearly: "Anual",
  },
  nameParts: { first: "Nombre", middle: "Segundo nombre", last: "Apellido" },
  addressParts: {
    line1: "Dirección",
    line2: "Apartamento, suite (opcional)",
    city: "Ciudad",
    state: "Estado",
    postal_code: "Código postal",
  },
};

export function questionnaireUi(language: AppLanguage): UiCopy {
  return language === "es" ? ES : EN;
}