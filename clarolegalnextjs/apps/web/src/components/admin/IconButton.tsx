import Link from "next/link";
import type { ReactNode } from "react";

function Glyph({ name }: { name: "view" | "edit" | "add" | "delete" | "grip" }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "view") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden width="18" height="18">
        <path {...common} d="M2.5 12S6.5 6.5 12 6.5 21.5 12 21.5 12 17.5 17.5 12 17.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.5" {...common} />
      </svg>
    );
  }
  if (name === "edit") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden width="18" height="18">
        <path {...common} d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
        <path {...common} d="M13.5 6.5l3 3" />
      </svg>
    );
  }
  if (name === "add") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden width="18" height="18">
        <path {...common} d="M12 5v14M5 12h14" />
      </svg>
    );
  }
  if (name === "grip") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden width="18" height="18">
        <path {...common} d="M9 7h.01M15 7h.01M9 12h.01M15 12h.01M9 17h.01M15 17h.01" strokeWidth="3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden width="18" height="18">
      <path {...common} d="M5 7h14M9 7V5h6v2M8 7l.7 12h6.6L16 7" />
    </svg>
  );
}

export function IconButton({
  label,
  name,
  href,
  onClick,
  disabled,
  tone = "default",
}: {
  label: string;
  name: "view" | "edit" | "add" | "delete" | "grip";
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  tone?: "default" | "primary" | "danger";
}) {
  const className = `icon-btn${tone === "primary" ? " icon-btn--primary" : ""}${tone === "danger" ? " icon-btn--danger" : ""}`;
  const inner: ReactNode = <Glyph name={name} />;
  if (href) {
    return (
      <Link className={className} href={href} aria-label={label} title={label}>
        {inner}
      </Link>
    );
  }
  return (
    <button className={className} type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
}
