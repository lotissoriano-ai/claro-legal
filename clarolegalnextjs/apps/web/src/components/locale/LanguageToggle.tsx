"use client";

import { usePathname, useRouter } from "next/navigation";
import { shellCopy } from "@/i18n/shell";
import { useDisplayLocaleContext } from "@/modules/m4-locale/DisplayLocaleContext";
import { languageOf, switchLocaleInPath, type AppLanguage } from "@/lib/locale";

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

  async function select(next: AppLanguage) {
    if (next === current) return;
    if (displayCtx?.mode === "display-only") {
      displayCtx.setDisplayLocale(next);
      return;
    }
    const href = switchLocaleInPath(pathname, next);
    router.push(href);
  }

  async function persist(next: AppLanguage) {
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
  }

  function onPick(next: AppLanguage) {
    void persist(next);
    void select(next);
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
          onClick={() => onPick(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}