"use client";

import Link from "next/link";
import { LanguageToggle } from "@/components/locale/LanguageToggle";
import { usePathname } from "next/navigation";
import { signInCopy } from "@/modules/m4-locale/copy/auth";
import { languageOf } from "@/lib/locale";

/** Shared EN/ES header for public auth pages (sign-in, forgot password, etc.). */
export function PublicPortalHeader({ homeHref = "/" }: { homeHref?: string }) {
  const locale = languageOf(usePathname().split("/").filter(Boolean)[0]);
  const copy = signInCopy(locale);
  const home = homeHref.startsWith("/") ? homeHref : `/${locale}`;

  return (
    <header className="portal-header portal-header--auth">
      <Link className="brand portal-header__brand" href={home}>
        <div className="brand-mark" aria-hidden>
          C
        </div>
        <div>
          <div className="brand-name">Claro Legal</div>
          <div className="brand-tagline">{copy.brandTagline}</div>
        </div>
      </Link>
      <LanguageToggle className="language-toggle--portal" />
    </header>
  );
}