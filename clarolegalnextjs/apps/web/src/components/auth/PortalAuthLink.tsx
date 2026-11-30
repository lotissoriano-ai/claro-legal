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
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        Sign out
      </button>
    </div>
  );
}
