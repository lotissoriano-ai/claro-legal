"use client";

import { usePathname } from "next/navigation";
import { useLogoutFunction } from "@propelauth/nextjs/client";
import { shellCopy } from "@/i18n/shell";
import { languageOf, type AppLanguage } from "@/lib/locale";
import { signOutLandingPath } from "@/lib/signIn";

type PortalSignOutButtonProps = {
  language?: AppLanguage;
  className?: string;
};

export function PortalSignOutButton({ language, className = "portal-signout" }: PortalSignOutButtonProps) {
  const pathname = usePathname();
  const logout = useLogoutFunction();
  const lang = language ?? languageOf(pathname.split("/").filter(Boolean)[0]);
  const label = shellCopy(lang).nav.signOut;

  async function signOut() {
    await logout();
    window.location.replace(signOutLandingPath(pathname || "/"));
  }

  return (
    <button type="button" className={className} onClick={() => void signOut()}>
      {label}
    </button>
  );
}