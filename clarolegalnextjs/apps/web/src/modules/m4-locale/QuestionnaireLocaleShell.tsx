"use client";

import type { ReactNode } from "react";
import { DisplayLocaleProvider } from "./DisplayLocaleContext";

/** M4-06: language switch is display-only — no remount, no answer API locale param. */
export function QuestionnaireLocaleShell({ locale, children }: { locale: string; children: ReactNode }) {
  return (
    <DisplayLocaleProvider initialLocale={locale} mode="display-only">
      {children}
    </DisplayLocaleProvider>
  );
}