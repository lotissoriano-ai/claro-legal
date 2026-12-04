"use client";

import { useUser } from "@propelauth/nextjs/client";
import { useEffect, useRef } from "react";
import { languageOf } from "@/lib/locale";
import { syncGateLocaleToProfile } from "@/lib/localeGateClient";
import { usePathname } from "next/navigation";

/** Once per browser session after PropelAuth login (incl. OAuth callback). */
export function LocaleGateProfileSync() {
  const auth = useUser();
  const pathname = usePathname();
  const done = useRef(false);

  useEffect(() => {
    if (auth.loading || !auth.isLoggedIn || done.current) {
      return;
    }
    done.current = true;
    const seg = pathname.split("/").filter(Boolean)[0];
    const pathLang = seg === "en" || seg === "es" ? languageOf(seg) : undefined;
    void syncGateLocaleToProfile(pathLang);
  }, [auth.loading, auth.isLoggedIn, pathname]);

  return null;
}