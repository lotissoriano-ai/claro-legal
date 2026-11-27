"use client";

import { usePathname } from "next/navigation";

type SectionInfoTipProps = {
  text: string;
  label?: string;
};

export function SectionInfoTip({ text, label }: SectionInfoTipProps) {
  const pathname = usePathname();
  const locale = pathname.split("/").filter(Boolean)[0] || "en";
  const aboutFallback = locale.startsWith("es") ? "Acerca de esta sección" : "About this section";
  const aria = label?.trim() || aboutFallback;
  const copy = text.trim();
  if (!copy) return null;

  return (
    <span className="section-info">
      <button type="button" className="section-info-trigger" aria-label={aria}>
        i
      </button>
      <span role="tooltip" className="section-info-tip">
        {copy}
      </span>
    </span>
  );
}
