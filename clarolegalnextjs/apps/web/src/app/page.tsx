import Link from "next/link";
import { PortalAuthLink } from "@/components/auth/PortalAuthLink";
import { NoWorkspaceAssigned } from "@/components/portal/NoWorkspaceAssigned";
import { loadAccess } from "@/lib/access";

const checkoutUrl =
  process.env.NEXT_PUBLIC_WOO_CHECKOUT_URL?.trim() || process.env.NEXT_PUBLIC_WOO_SHOP_URL?.trim() || null;

const portals = [
  {
    key: "client",
    href: "/en/dashboard",
    title: "Client workspace",
    description:
      "Continue your questionnaire, review generated court forms, and manage signatures in one guided flow.",
    icon: "§",
    iconClass: "portal-card-icon--client",
  },
  {
    key: "firm",
    href: "/en/firm/dashboard",
    title: "Law firm portal",
    description:
      "Oversee client matters, track firm discounts, and collaborate without exposing sensitive case details in email.",
    icon: "⚖",
    iconClass: "portal-card-icon--firm",
  },
  {
    key: "admin",
    href: "/en/admin/dashboard",
    title: "AdminStaff",
    description:
      "Entitlements, firms, analytics, and operational controls aligned with Claro Legal service boundaries.",
    icon: "◆",
    iconClass: "portal-card-icon--admin",
  },
] as const;

export default async function HomePage() {
  const result = await loadAccess();
  const adminTitle =
    result.ok && result.access.portals.admin
      ? result.access.user.is_platform_admin
        ? "SuperAdmin"
        : "AdminStaff"
      : null;

  return (
    <div className="app-bg">
      <main className="portal">
        <header className="portal-header">
          <div className="brand">
            <div className="brand-mark" aria-hidden>
              C
            </div>
            <div>
              <div className="brand-name">Claro Legal</div>
              <div className="brand-tagline">Clarity in legal paperwork</div>
            </div>
          </div>
          <PortalAuthLink />
        </header>
        <div className="portal-hero">
          <h1>Legal forms with confidence, not confusion.</h1>
          <p>
            {result.ok &&
            (result.access.portals.client || result.access.portals.firm || result.access.portals.admin)
              ? "A secure workspace for self-represented clients and partner firms. The portals below follow the access granted to this account."
              : "A secure workspace for self-represented clients and partner firms. Complete your purchase to open your client workspace."}
          </p>
        </div>
        {result.ok ? (
          result.access.portals.client || result.access.portals.firm || result.access.portals.admin ? (
            <div className="portal-grid">
              {portals
                .filter((portal) => result.access.portals[portal.key])
                .map((portal) => (
            <Link key={portal.href} href={portal.href} className="portal-card">
              <div className={`portal-card-icon ${portal.iconClass}`}>{portal.icon}</div>
              <h2>{portal.key === "admin" && adminTitle ? adminTitle : portal.title}</h2>
              <p>{portal.description}</p>
              <span className="portal-card-link">
                Enter workspace <span aria-hidden>→</span>
              </span>
            </Link>
                ))}
            </div>
          ) : (
            <NoWorkspaceAssigned email={result.access.user.email} checkoutUrl={checkoutUrl} />
          )
        ) : (
          <p className="portal-note">{result.message}</p>
        )}
      </main>
    </div>
  );
}
