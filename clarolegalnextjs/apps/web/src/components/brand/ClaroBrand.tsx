import Link from "next/link";
import { ClaroMark } from "@/components/brand/ClaroMark";

type ClaroBrandProps = {
  href?: string;
  className?: string;
  /** compact = mark only. full = mark + bilingual tagline. */
  variant?: "full" | "compact";
};

/** Shared Claro lockup — matches claro_final_blue.html. */
export function ClaroBrand({ href, className, variant = "full" }: ClaroBrandProps) {
  const classes = ["claro-brand-lockup", variant === "full" ? "claro-brand-lockup--full" : "claro-brand-lockup--compact", className]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      <ClaroMark />
      {variant === "full" ? (
        <p className="claro-brand-tagline">
          <span className="claro-brand-tagline-es">A tu lado en cada trámite</span>
          <span className="claro-brand-tagline-en">By your side for every form</span>
        </p>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} aria-label="Claro home">
        {inner}
      </Link>
    );
  }
  return <div className={classes}>{inner}</div>;
}