"use client";

import { ClaroBrand } from "@/components/brand/ClaroBrand";
import { LanguageToggle } from "@/components/locale/LanguageToggle";
import { usePathname } from "next/navigation";
import { languageOf } from "@/lib/locale";

/** Shared EN/ES header for public auth pages (sign-in, forgot password, etc.). */
export function PublicPortalHeader({
  homeHref = "/",
  /** M3 sign-in: centered lockup only (`portal-header`, no left-aligned `portal-header--auth`). */
  variant = "auth",
}: {
  homeHref?: string;
  variant?: "signin" | "auth";
}) {
  const locale = languageOf(usePathname().split("/").filter(Boolean)[0]);
  const home = homeHref.startsWith("/") ? homeHref : `/${locale}`;

  const headerClass = variant === "signin" ? "portal-header" : "portal-header portal-header--auth";
  const brandClass =
    variant === "signin" ? "claro-brand-lockup--auth" : "claro-brand-lockup--auth portal-header__brand";

  return (
    <header className={headerClass}>
      <ClaroBrand href={home} variant="full" className={brandClass} />
      <LanguageToggle className="language-toggle--portal" />
    </header>
  );
}