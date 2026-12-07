import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@propelauth/nextjs/server/app-router";
import { PublicPortalHeader } from "@/modules/m4-locale";
import { propelAuthSsoLoginUrl, ssoCheckEnabled, wooMyAccountUrl } from "@/lib/ssoCheck";
import { signInPath } from "@/lib/signIn";

const APP_ORIGIN = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "http://localhost:3000";

export default async function SsoCheckPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!ssoCheckEnabled()) {
    notFound();
  }

  const { locale } = await params;
  const user = await getUser();
  const returnTo = `/${locale}/auth/sso-check`;
  const authUrl = process.env.NEXT_PUBLIC_AUTH_URL?.replace(/\/$/, "") ?? "";

  return (
    <div className="app-bg">
      <main className="portal launch-page">
        <PublicPortalHeader homeHref="/" />
        <section className="panel">
          <div className="panel-header">
            <h2>SSO check (PropelAuth)</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">
              Compare Claro session with the shop <code>claro-legal-sso</code> on the same PropelAuth org. Log in on one
              site, then use &quot;PropelAuth SSO login&quot; on the other (same browser).
            </p>

            <h3 style={{ marginTop: "1rem" }}>Claro ({APP_ORIGIN})</h3>
            {user ? (
              <ul className="list-plain">
                <li>
                  <strong>Status:</strong> signed in
                </li>
                <li>
                  <strong>Email:</strong> {user.email ?? "—"}
                </li>
                <li>
                  <strong>User id:</strong> {user.userId}
                </li>
              </ul>
            ) : (
              <p className="audit-empty">Not signed in on Claro (no SSR session).</p>
            )}

            <div style={{ marginTop: "1rem", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              <a className="btn btn--small" href={propelAuthSsoLoginUrl(returnTo)}>
                PropelAuth SSO login
              </a>
              <Link className="btn btn--small" href={signInPath(locale, returnTo)}>
                Claro password sign-in
              </Link>
              <a className="btn btn--small" href="/api/auth/logout">
                Claro logout
              </a>
              <Link className="btn btn--small" href={`/${locale}/dashboard`}>
                Dashboard
              </Link>
            </div>

            <h3 style={{ marginTop: "1.5rem" }}>Online store</h3>
            <p className="timeline-meta">
              Auth URL: <strong>{authUrl || "(unset)"}</strong>
            </p>
            <a className="btn btn--small" href={wooMyAccountUrl()} target="_blank" rel="noreferrer">
              Open My Account (new tab)
            </a>

            <h3 style={{ marginTop: "1.5rem" }}>Manual test</h3>
            <ol className="list-plain" style={{ paddingLeft: "1.25rem" }}>
              <li>Sign in on the shop My Account (plugin).</li>
              <li>
                In the same browser, click <strong>PropelAuth SSO login</strong> above — expect no password if IdP
                session is shared.
              </li>
              <li>Sign out on Claro, repeat from Claro → shop.</li>
            </ol>
          </div>
        </section>
      </main>
    </div>
  );
}