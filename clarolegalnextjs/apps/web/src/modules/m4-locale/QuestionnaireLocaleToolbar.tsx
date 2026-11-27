"use client";

import { LanguageToggle } from "@/components/locale/LanguageToggle";

export function QuestionnaireLocaleToolbar({ matterId }: { matterId: string }) {
  return (
    <div className="qn-toolbar">
      <LanguageToggle matterId={matterId} />
    </div>
  );
}