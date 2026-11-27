"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { languageOf, switchLocaleInPath, type AppLanguage } from "@/lib/locale";

type Mode = "navigate" | "display-only";

type DisplayLocaleContextValue = {
  mode: Mode;
  displayLocale: AppLanguage;
  setDisplayLocale: (next: AppLanguage) => void;
};

const DisplayLocaleContext = createContext<DisplayLocaleContextValue | null>(null);

export function DisplayLocaleProvider({
  initialLocale,
  mode,
  children,
}: {
  initialLocale: string;
  mode: Mode;
  children: ReactNode;
}) {
  const [displayLocale, setDisplayLocaleState] = useState<AppLanguage>(() => languageOf(initialLocale));
  const setDisplayLocale = useCallback(
    (next: AppLanguage) => {
      setDisplayLocaleState(next);
      if (mode === "display-only" && typeof window !== "undefined") {
        const href = switchLocaleInPath(window.location.pathname, next);
        window.history.replaceState(window.history.state, "", href);
      }
    },
    [mode],
  );
  const value = useMemo(
    () => ({ mode, displayLocale, setDisplayLocale }),
    [mode, displayLocale, setDisplayLocale],
  );
  return <DisplayLocaleContext.Provider value={value}>{children}</DisplayLocaleContext.Provider>;
}

export function useDisplayLocaleContext(): DisplayLocaleContextValue | null {
  return useContext(DisplayLocaleContext);
}

export function useEffectiveDisplayLocale(pathLocale: string): AppLanguage {
  const ctx = useDisplayLocaleContext();
  return ctx?.displayLocale ?? languageOf(pathLocale);
}