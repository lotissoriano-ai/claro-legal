"use client";

import { usePathname } from "next/navigation";
import { useLogoutFunction, useUser } from "@propelauth/nextjs/client";
import { signOutLandingPath } from "@/lib/signIn";

export function PortalAuthLink() {
  const pathname = usePathname();
  const auth = useUser();
  const logout = useLogoutFunction();

  if (auth.loading || !auth.isLoggedIn) {
    return null;
  }

  async function signOut() {
    await logout();
    window.location.assign(signOutLandingPath(pathname || "/en/dashboard"));
  }

  return (
    <div className="portal-auth">
      <span className="portal-auth-email">{auth.user.email}</span>
      <button type="button" className="portal-signout" onClick={signOut}>
        Sign out
      </button>
    </div>
  );
}
