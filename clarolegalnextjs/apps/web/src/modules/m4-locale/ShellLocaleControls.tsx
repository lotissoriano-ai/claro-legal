"use client";

import { LanguageToggle } from "@/components/locale/LanguageToggle";

/** M4 hook-ins for dashboard shell — M3 keeps layout; only mount these two components. */
export function ShellSidebarLocale({ matterId }: { matterId?: string }) {
  return <LanguageToggle matterId={matterId} className="language-toggle--sidebar" />;
}

export function ShellTopbarLocale({ matterId }: { matterId?: string }) {
  return <LanguageToggle matterId={matterId} className="language-toggle--topbar" />;
}