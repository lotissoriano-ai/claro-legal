"use client";

import { usePathname, useRouter } from "next/navigation";
import { shellCopy } from "@/i18n/shell";
import { useDisplayLocaleContext } from "@/modules/m4-locale/DisplayLocaleContext";
import { persistGateLocale } from "@/lib/localeGateClient";
import { languageOf, switchLocaleInPath, type AppLanguage } from "@/lib/locale";
import { useEffect } from "react";

type LanguageToggleProps = {
  className?: string;
  matterId?: string;
};

export function LanguageToggle({ className, matterId }: LanguageToggleProps) {
  const pathname = usePathname();
  const router = useRouter();
  const displayCtx = useDisplayLocaleContext();
  const pathLang = languageOf(pathname.split("/").filter(Boolean)[0]);
  const current = displayCtx?.mode === "display-only" ? displayCtx.displayLocale : pathLang;
  const t = shellCopy(current);

  useEffect(() => {
    if (displayCtx?.mode === "display-only") {
      return;
    }
    void persistGateLocale(pathLang).catch(() => {});
  }, [displayCtx?.mode, pathLang]);

  async function onPick(next: AppLanguage) {
    if (next === current) return;
    if (displayCtx?.mode === "display-only") {
      displayCtx.setDisplayLocale(next);
      return;
    }
    try {
      await persistGateLocale(next);
    } catch {
      /* navigation still updates URL locale */
    }
    try {
      await fetch("/api/me/locale", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: next }),
      });
      if (matterId) {
        await fetch(`/api/matters/${matterId}/locale`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: next }),
        });
      }
    } catch {
      /* display switch still works via URL */
    }
    router.push(switchLocaleInPath(pathname, next));
  }

  return (
    <div className={`language-toggle${className ? ` ${className}` : ""}`} role="group" aria-label={t.language.label}>
      {(["en", "es"] as const).map((code) => (
        <button
          key={code}
          type="button"
          className={`language-toggle__btn${current === code ? " language-toggle__btn--active" : ""}`}
          aria-pressed={current === code}
          lang={code}
          onClick={() => void onPick(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}