"use client";

import { useUser } from "@propelauth/nextjs/client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { signOutLandingPath } from "@/lib/signIn";

/** Re-check localhost session on client navigation (soft Link); full reload is not required. */
export function useWorkspaceSessionGuard(): void {
  const pathname = usePathname();
  const auth = useUser();
  const redirecting = useRef(false);

  function goSignIn() {
    if (redirecting.current) {
      return;
    }
    redirecting.current = true;
    window.location.replace(signOutLandingPath(pathname || "/"));
  }

  useEffect(() => {
    if (auth.loading) {
      return;
    }
    if (!auth.isLoggedIn) {
      goSignIn();
    }
  }, [auth.loading, auth.isLoggedIn, pathname]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch("/api/auth/userinfo", { credentials: "include", cache: "no-store" });
      if (cancelled || redirecting.current) {
        return;
      }
      if (!res.ok) {
        goSignIn();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);
}