import Link from "next/link";
import { getUser } from "@propelauth/nextjs/server/app-router";
import { PortalSignOutButton } from "@/components/auth/PortalSignOutButton";
import { ClaroBrand } from "@/components/brand/ClaroBrand";
import type { PortalAccess } from "@/lib/access";
import { languageOf } from "@/lib/locale";
import { portalHomeCopy } from "@/modules/m4-locale/copy/portalHome";
import { wooMyAccountUrl } from "@/lib/ssoCheck";

export async function PortalHomeView({
  locale,
  access,
  loadError,
}: {
  locale: string;
  access?: PortalAccess;
  loadError?: string;
}) {
  const lang = languageOf(locale);
  const copy = portalHomeCopy(lang);
  const sessionUser = await getUser();
  const email = access?.user.email?.trim() || sessionUser?.email?.trim() || null;
  const portals = access?.portals;
  const signedIn = Boolean(sessionUser);

  return (
    <div className="app-bg portal-home">
      <header className="portal-home__bar">
        {signedIn && email ? (
          <span className="portal-home__account">{email}</span>
        ) : null}
        {signedIn ? <PortalSignOutButton language={lang} /> : null}
      </header>
      <main className="portal-home__main">
        <ClaroBrand href={`/${locale}`} variant="full" className="claro-brand-lockup--auth" />
        <p className="portal-home__tagline">{copy.brandTagline}</p>
        <h1 className="portal-home__title">{copy.heroTitle}</h1>
        <p className="portal-home__lead">{signedIn ? copy.heroSignedIn : copy.heroGuest}</p>
        {loadError ? <p className="signin-message">{loadError}</p> : null}
        {portals ? (
          <div className="portal-home__cards">
            {portals.client ? (
              <section className="panel portal-home__card">
                <h2>{copy.portals.client.title}</h2>
                <p>{copy.portals.client.description}</p>
                <Link className="btn btn--primary" href={`/${locale}/dashboard`}>
                  {copy.enterWorkspace}
                </Link>
              </section>
            ) : null}
            {portals.firm ? (
              <section className="panel portal-home__card">
                <h2>{copy.portals.firm.title}</h2>
                <p>{copy.portals.firm.description}</p>
                <Link className="btn btn--primary" href={`/${locale}/firm/dashboard`}>
                  {copy.enterWorkspace}
                </Link>
              </section>
            ) : null}
            {portals.admin ? (
              <section className="panel portal-home__card">
                <h2>{copy.portals.adminStaff.title}</h2>
                <p>{copy.portals.adminStaff.description}</p>
                <Link className="btn btn--primary" href={`/${locale}/admin/dashboard`}>
                  {copy.enterWorkspace}
                </Link>
              </section>
            ) : null}
          </div>
        ) : null}
        {signedIn && portals && !portals.client && !portals.firm && !portals.admin ? (
          <section className="panel portal-home__card">
            <h2>{copy.noWorkspace.title}</h2>
            <p>{email ? copy.noWorkspace.signedInAs(email) : copy.noWorkspace.signedInGeneric}</p>
            <p>{copy.noWorkspace.purchaseHint}</p>
            <div className="portal-home__actions">
              <a className="btn btn--primary" href={wooMyAccountUrl()}>
                {copy.noWorkspace.checkout}
              </a>
              <Link className="admin-link" href={`/${locale}/support/access`}>
                {copy.noWorkspace.supportLink}
              </Link>
            </div>
            <p className="signin-meta">{copy.noWorkspace.wrongAccount}</p>
          </section>
        ) : null}
        {!signedIn ? (
          <p className="signin-meta">
            <Link href={`/${locale}/sign-in?return_to_path=${encodeURIComponent(`/${locale}/dashboard`)}`}>
              {copy.enterWorkspace}
            </Link>
          </p>
        ) : null}
      </main>
    </div>
  );
}