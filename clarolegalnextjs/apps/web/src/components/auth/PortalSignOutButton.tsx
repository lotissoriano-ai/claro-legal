"use client";

import { usePathname } from "next/navigation";
import { useLogoutFunction } from "@propelauth/nextjs/client";
import { SignOutIcon } from "@/components/icons/UiIcons";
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
    try {
      await logout();
    } finally {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include", cache: "no-store" }).catch(
        () => undefined,
      );
      window.location.replace(signOutLandingPath(pathname || "/"));
    }
  }

  return (
    <button type="button" className={className} onClick={() => void signOut()}>
      <SignOutIcon />
      {label}
    </button>
  );
}