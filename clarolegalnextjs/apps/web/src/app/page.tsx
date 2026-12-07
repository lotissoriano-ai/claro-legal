import Link from "next/link";
import { ClaroBrand } from "@/components/brand/ClaroBrand";
import { PortalAuthLink } from "@/components/auth/PortalAuthLink";
import { NoWorkspaceAssigned } from "@/components/portal/NoWorkspaceAssigned";
import { loadAccess } from "@/lib/access";
import { languageOf, type AppLanguage } from "@/lib/locale";
import { portalHomeCopy } from "@/modules/m4-locale/copy/portalHome";

const checkoutUrl =
  process.env.NEXT_PUBLIC_WOO_CHECKOUT_URL?.trim() || process.env.NEXT_PUBLIC_WOO_SHOP_URL?.trim() || null;

function portalsFor(lang: AppLanguage) {
  const prefix = `/${lang}`;
  const copy = portalHomeCopy(lang).portals;
  return [
    {
      key: "client" as const,
      href: `${prefix}/dashboard`,
      ...copy.client,
      icon: "§",
      iconClass: "portal-card-icon--client",
    },
    {
      key: "firm" as const,
      href: `${prefix}/firm/dashboard`,
      ...copy.firm,
      icon: "⚖",
      iconClass: "portal-card-icon--firm",
    },
    {
      key: "admin" as const,
      href: `${prefix}/admin/dashboard`,
      ...copy.adminStaff,
      icon: "◆",
      iconClass: "portal-card-icon--admin",
    },
  ];
}

export default async function HomePage() {
  const result = await loadAccess();
  const userLang = result.ok ? languageOf(result.access.user.locale) : "en";
  const copy = portalHomeCopy(userLang);
  const portals = portalsFor(userLang);
  const hasPortal =
    result.ok && (result.access.portals.client || result.access.portals.firm || result.access.portals.admin);
  const adminTitle =
    result.ok && result.access.portals.admin
      ? result.access.user.is_platform_admin
        ? "SuperAdmin"
        : "AdminStaff"
      : null;

  return (
    <div className="app-bg">
      <main className="portal portal--home">
        <header className="portal-header">
          <ClaroBrand href="/" variant="full" className="claro-brand-lockup--auth" />
          <PortalAuthLink language={userLang} serverEmail={result.ok ? result.access.user.email : null} />
        </header>
        <div className="portal-hero">
          <h1>{copy.heroTitle}</h1>
          {hasPortal ? <p>{copy.heroSignedIn}</p> : null}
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
                      {copy.enterWorkspace} <span aria-hidden>→</span>
                    </span>
                  </Link>
                ))}
            </div>
          ) : (
            <NoWorkspaceAssigned
              email={result.access.user.email}
              checkoutUrl={checkoutUrl}
              language={userLang}
              localePath={userLang}
            />
          )
        ) : (
          <p className="portal-note">{result.message}</p>
        )}
      </main>
    </div>
  );
}
