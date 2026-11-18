import Link from "next/link";
import { SignInForm } from "@/components/auth/SignInForm";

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
      : `/${locale}/dashboard`;
  const loginHint = query.login_hint?.trim() || undefined;

  return (
    <div className="app-bg">
      <main className="portal signin-page">
        <header className="portal-header">
          <Link className="brand" href="/">
            <div className="brand-mark" aria-hidden>
              C
            </div>
            <div>
              <div className="brand-name">Claro Legal</div>
              <div className="brand-tagline">Clarity in legal paperwork</div>
            </div>
          </Link>
        </header>
        <section className="panel signin-panel">
          <div className="panel-header">
            <h2 className="signin-title">Sign in</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">
              Use the email and password for your Claro Legal account. Checkout and invitations use the same email.
            </p>
            <SignInForm locale={locale} returnToPath={returnTo} loginHint={loginHint} />
            <p className="signin-meta">
              <Link href="/">Back to home</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}