"use client";

import { LanguageToggle } from "@/components/locale/LanguageToggle";
import { customerPortalCopy } from "@/modules/m4-locale/copy/customerPortal";
import { shellCopy } from "@/i18n/shell";
import { languageOf } from "@/lib/locale";

export function LanguageSettingsPanel({ locale }: { locale: string }) {
  const lang = languageOf(locale);
  const copy = shellCopy(lang);
  const settings = customerPortalCopy(lang).settings;
  return (
    <div className="signin-form">
      <p className="timeline-meta" style={{ margin: 0 }}>
        {settings.languageIntro}
      </p>
      <LanguageToggle />
      <p className="timeline-meta">
        {copy.language.label}: {copy.language.en} / {copy.language.es}
      </p>
    </div>
  );
}