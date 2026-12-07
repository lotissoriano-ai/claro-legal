"use client";

import { usePathname } from "next/navigation";
import { useUser } from "@propelauth/nextjs/client";
import { languageOf, type AppLanguage } from "@/lib/locale";
import { PortalSignOutButton } from "@/components/auth/PortalSignOutButton";
import { MailIcon } from "@/components/icons/UiIcons";

type PortalAuthLinkProps = {
  /** When the server already confirmed a session (e.g. home `/` with no workspace). */
  serverEmail?: string | null;
  language?: AppLanguage;
};

export function PortalAuthLink({ serverEmail, language }: PortalAuthLinkProps) {
  const pathname = usePathname();
  const auth = useUser();
  const lang = language ?? languageOf(pathname.split("/").filter(Boolean)[0]);

  const email = serverEmail ?? (auth.isLoggedIn ? auth.user.email : null);
  if (!email) {
    if (auth.loading && !serverEmail) {
      return null;
    }
    return null;
  }

  return (
    <div className="portal-auth">
      <span className="portal-auth-email">
        <MailIcon />
        {email}
      </span>
      <PortalSignOutButton language={lang} />
    </div>
  );
}
