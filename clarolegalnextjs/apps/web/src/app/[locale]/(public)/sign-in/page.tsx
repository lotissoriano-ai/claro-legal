import Link from "next/link";
import { SignInForm } from "@/components/auth/SignInForm";
import { PublicPortalHeader, signInCopy } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";

export default async function SignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ return_to_path?: string; login_hint?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const returnTo =
    query.return_to_path?.startsWith("/") && !query.return_to_path.startsWith("//")
      ? query.return_to_path
      : `/${locale}`;
  const loginHint = query.login_hint?.trim() || undefined;
  const copy = signInCopy(languageOf(locale));

  return (
    <div className="app-bg">
      <main className="portal signin-page">
        <PublicPortalHeader homeHref="/" />
        <section className="panel signin-panel">
          <div className="panel-header">
            <h2 className="signin-title">{copy.title}</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">{copy.intro}</p>
            <SignInForm locale={locale} returnToPath={returnTo} loginHint={loginHint} />
            <p className="signin-meta">
              <Link href="/">{copy.backHome}</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}