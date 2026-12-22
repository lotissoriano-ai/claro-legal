"use client";

import type { AppLanguage } from "@/lib/locale";

type EnEsToggleProps = {
  value: AppLanguage;
  onChange: (next: AppLanguage) => void;
  groupLabel: string;
};

export function EnEsToggle({ value, onChange, groupLabel }: EnEsToggleProps) {
  return (
    <div className="language-toggle language-toggle--onoff" role="group" aria-label={groupLabel}>
      {(["en", "es"] as const).map((code) => (
        <button
          key={code}
          type="button"
          className={`language-toggle__btn${value === code ? " language-toggle__btn--active" : ""}`}
          aria-pressed={value === code}
          lang={code}
          onClick={() => onChange(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}