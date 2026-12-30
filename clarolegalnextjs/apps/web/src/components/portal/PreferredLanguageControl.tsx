"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { EnEsToggle } from "@/components/admin/EnEsToggle";
import { useAuthToast } from "@/components/auth/AuthToastProvider";
import { languageOf, switchLocaleInPath, type AppLanguage } from "@/lib/locale";
import { persistGateLocale } from "@/lib/localeGateClient";

type PreferredLanguageControlProps = {
  initial: AppLanguage;
  localeLabel: string;
  localeHint: string;
  saved: string;
  error: string;
};

export function PreferredLanguageControl({
  initial,
  localeLabel,
  localeHint,
  saved,
  error,
}: PreferredLanguageControlProps) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { showAuthToast } = useAuthToast();
  const [value, setValue] = useState<AppLanguage>(initial);
  const [busy, setBusy] = useState(false);

  async function onPick(next: AppLanguage) {
    if (next === value || busy) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/me/locale", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: next }),
      });
      if (!res.ok) {
        showAuthToast(error, "error");
        return;
      }
      await persistGateLocale(next).catch(() => undefined);
      setValue(next);
      showAuthToast(saved, "success");
      router.push(switchLocaleInPath(pathname, next));
    } catch {
      showAuthToast(error, "error");
    } finally {
      setBusy(false);
    }
  }

  const pathLang = languageOf(pathname.split("/").filter(Boolean)[0]);
  const display = busy ? value : value || pathLang;

  return (
    <div className="portal-settings-notify__card">
      <div className="portal-settings-notify__row">
        <span className="portal-settings-notify__label">{localeLabel}</span>
        <EnEsToggle value={display} onChange={(next) => void onPick(next)} groupLabel={localeLabel} />
      </div>
      <p className="portal-settings-notify__hint">{localeHint}</p>
    </div>
  );
}