import Link from "next/link";
import { PortalAuthLink } from "@/components/auth/PortalAuthLink";
import { NoWorkspaceAssigned } from "@/components/portal/NoWorkspaceAssigned";
import { loadAccess } from "@/lib/access";
import { readInitialLocale } from "@/lib/initialLocale";
import { resolveDisplayLocale } from "@/lib/localeResolve";
import type { AppLanguage } from "@/lib/locale";
import { adminPortalCopy } from "@/modules/m4-locale";
import { portalHomeCopy } from "@/modules/m4-locale/copy/portalHome";

const checkoutUrl =
  process.env.NEXT_PUBLIC_WOO_CHECKOUT_URL?.trim() || process.env.NEXT_PUBLIC_WOO_SHOP_URL?.trim() || null;

export default async function HomePage() {
  const [result, initialLocale] = await Promise.all([loadAccess(), readInitialLocale()]);
  const language: AppLanguage = resolveDisplayLocale({
    pathLocale: "en",
    userLocale: result.ok ? result.access.user.locale : null,
    initialLocale,
  });
  const home = portalHomeCopy(language);
  const adminRole = adminPortalCopy(language).role;

  const portals = [
    {
      key: "client" as const,
      href: `/${language}/dashboard`,
      title: home.portals.client.title,
      description: home.portals.client.description,
      icon: "§",
      iconClass: "portal-card-icon--client",
    },
    {
      key: "firm" as const,
      href: `/${language}/firm/dashboard`,
      title: home.portals.firm.title,
      description: home.portals.firm.description,
      icon: "⚖",
      iconClass: "portal-card-icon--firm",
    },
    {
      key: "admin" as const,
      href: `/${language}/admin/dashboard`,
      title: home.portals.adminStaff.title,
      description: home.portals.adminStaff.description,
      icon: "◆",
      iconClass: "portal-card-icon--admin",
    },
  ];

  const adminTitle =
    result.ok && result.access.portals.admin
      ? result.access.user.is_platform_admin
        ? adminRole.superAdmin
        : adminRole.adminStaff
      : null;

  const hasPortal =
    result.ok && (result.access.portals.client || result.access.portals.firm || result.access.portals.admin);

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
              <div className="brand-tagline">{home.brandTagline}</div>
            </div>
          </div>
          <PortalAuthLink
            serverEmail={result.ok ? result.access.user.email : null}
            language={language}
          />
        </header>
        <div className="portal-hero">
          <h1>{home.heroTitle}</h1>
          <p>{hasPortal ? home.heroSignedIn : home.heroGuest}</p>
        </div>
        {result.ok ? (
          hasPortal ? (
            <div className="portal-grid">
              {portals
                .filter((portal) => result.access.portals[portal.key])
                .map((portal) => (
                  <Link key={portal.href} href={portal.href} className="portal-card">
                    <div className={`portal-card-icon ${portal.iconClass}`}>{portal.icon}</div>
                    <h2>{portal.key === "admin" && adminTitle ? adminTitle : portal.title}</h2>
                    <p>{portal.description}</p>
                    <span className="portal-card-link">
                      {home.enterWorkspace} <span aria-hidden>→</span>
                    </span>
                  </Link>
                ))}
            </div>
          ) : (
            <NoWorkspaceAssigned
              email={result.access.user.email}
              checkoutUrl={checkoutUrl}
              language={language}
              localePath={language}
            />
          )
        ) : (
          <p className="portal-note">{result.message}</p>
        )}
      </main>
    </div>
  );
}