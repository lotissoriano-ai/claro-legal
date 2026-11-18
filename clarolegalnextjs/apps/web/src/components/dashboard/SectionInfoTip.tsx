"use client";

type SectionInfoTipProps = {
  text: string;
  label?: string;
};

export function SectionInfoTip({ text, label = "About this section" }: SectionInfoTipProps) {
  const copy = text.trim();
  if (!copy) return null;

  return (
    <span className="section-info">
      <button type="button" className="section-info-trigger" aria-label={label}>
        i
      </button>
      <span role="tooltip" className="section-info-tip">
        {copy}
      </span>
    </span>
  );
}
