"use client";

import { customerPortalCopy } from "@/modules/m4-locale/copy/customerPortal";
import { shellCopy } from "@/i18n/shell";
import { languageOf } from "@/lib/locale";

export function LanguageSettingsPanel({ locale }: { locale: string }) {
  const lang = languageOf(locale);
  const copy = shellCopy(lang);
  const settings = customerPortalCopy(lang).settings;
  const current = lang === "es" ? copy.language.es : copy.language.en;
  return (
    <div className="signin-form">
      <p className="timeline-meta" style={{ margin: 0 }}>
        {settings.languageIntro}
      </p>
      <p className="timeline-meta" style={{ margin: 0 }}>
        {copy.language.label}: <strong>{current}</strong>
      </p>
      <p className="timeline-meta">{settings.languageTopbarHint}</p>
    </div>
  );
}