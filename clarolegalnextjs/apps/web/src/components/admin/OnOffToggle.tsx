"use client";

type OnOffToggleProps = {
  value: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  groupLabel: string;
  onLabel?: string;
  offLabel?: string;
};

export function OnOffToggle({
  value,
  onChange,
  disabled = false,
  groupLabel,
  onLabel = "ON",
  offLabel = "OFF",
}: OnOffToggleProps) {
  return (
    <div
      className="language-toggle language-toggle--onoff"
      role="group"
      aria-label={groupLabel}
      aria-disabled={disabled || undefined}
    >
      <button
        type="button"
        className={`language-toggle__btn${value ? " language-toggle__btn--active" : ""}`}
        aria-pressed={value}
        disabled={disabled}
        onClick={() => onChange(true)}
      >
        {onLabel}
      </button>
      <button
        type="button"
        className={`language-toggle__btn${!value ? " language-toggle__btn--active" : ""}`}
        aria-pressed={!value}
        disabled={disabled}
        onClick={() => onChange(false)}
      >
        {offLabel}
      </button>
    </div>
  );
}