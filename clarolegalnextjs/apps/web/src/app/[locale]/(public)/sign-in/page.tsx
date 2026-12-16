import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@propelauth/nextjs/server/app-router";
import { SignInForm } from "@/components/auth/SignInForm";
import { SignInSupportLink } from "@/components/auth/SignInSupportLink";
import { PublicPortalHeader, signInCopy } from "@/modules/m4-locale";
import { languageOf, switchLocaleInPath } from "@/lib/locale";
import {
  propelAuthSsoLoginUrl,
  shouldAttemptIdpSessionRestore,
  shouldFallbackToSilentSso,
  shouldServerRedirectToHostedSso,
  trySsoOnAuthGate,
} from "@/lib/ssoCheck";
import { localSignInPath } from "@/lib/signIn";

export default async function SignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    return_to_path?: string;
    login_hint?: string;
    local?: string;
    try_sso?: string;
    from_shop?: string;
    signed_out?: string;
  }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const signedOut = query.signed_out === "1";
  const returnTo =
    query.return_to_path?.startsWith("/") && !query.return_to_path.startsWith("//")
      ? query.return_to_path
      : `/${locale}`;
  const loginHint = query.login_hint?.trim() || undefined;
  const useLocalForm = query.local === "1";
  const trySso = query.try_sso === "1" || query.from_shop === "1";
  const sessionUser = await getUser();

  if (sessionUser && !signedOut) {
    redirect(switchLocaleInPath(returnTo, languageOf(locale)));
  }

  if (!useLocalForm && !sessionUser && shouldServerRedirectToHostedSso(signedOut, useLocalForm)) {
    redirect(propelAuthSsoLoginUrl(returnTo, loginHint));
  }

  const copy = signInCopy(languageOf(locale));
  const restoreIdpOnMount = shouldAttemptIdpSessionRestore(signedOut, useLocalForm);
  const fallbackSilentSso = shouldFallbackToSilentSso(signedOut, useLocalForm, trySso);

  return (
    <div className="app-bg">
      <main className="portal signin-page">
        <PublicPortalHeader homeHref="/" variant="signin" />
        <section className="panel signin-panel">
          <div className="panel-header">
            <h2 className="signin-title">{copy.title}</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">{copy.intro}</p>
            <SignInForm
              locale={locale}
              returnToPath={returnTo}
              loginHint={loginHint}
              skipAutoRedirect={signedOut}
              restoreIdpOnMount={restoreIdpOnMount}
              fallbackSilentSso={fallbackSilentSso}
            />
            {trySsoOnAuthGate() && !useLocalForm ? (
              <p className="signin-meta">
                <Link href={localSignInPath(locale, returnTo)}>{copy.localSignInLink}</Link>
              </p>
            ) : null}
            <p className="signin-meta">
              <Link href="/">{copy.backHome}</Link>
            </p>
          </div>
        </section>
      </main>
      <SignInSupportLink locale={locale} />
    </div>
  );
}