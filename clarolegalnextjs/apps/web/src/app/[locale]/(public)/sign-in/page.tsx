import Link from "next/link";
import { ClaroBrand } from "@/components/brand/ClaroBrand";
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
          <ClaroBrand href="/" variant="full" className="claro-brand-lockup--auth" />
        </header>
        <section className="panel signin-panel">
          <div className="panel-body">
            <h2 className="signin-title">Sign in</h2>
            {/*<p className="qa-note">
              Use the email and password for your Claro account. Checkout and invitations use the same email.
            </p>*/}
            <SignInForm locale={locale} returnToPath={returnTo} loginHint={loginHint} />
          </div>
        </section>
      </main>
    </div>
  );
}