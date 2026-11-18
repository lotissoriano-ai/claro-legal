import Link from "next/link";
import { signInPath } from "@/lib/signIn";

type SupportAccessPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SupportAccessPage({ params }: SupportAccessPageProps) {
  const { locale } = await params;
  const login = signInPath(locale, `/${locale}/dashboard`);

  return (
    <main className="portal launch-page">
      <header className="portal-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            C
          </div>
          <div>
            <div className="brand-name">Claro Legal</div>
            <div className="brand-tagline">Access help</div>
          </div>
        </div>
      </header>
      <div className="portal-hero">
        <h1>Paid but can&apos;t get in?</h1>
        <p>
          If your card was charged, your access may take a minute after checkout. Open the full link from your order
          confirmation, or try signing in with the same email used at checkout.
        </p>
        <ol className="portal-note" style={{ textAlign: "left", maxWidth: "36rem" }}>
          <li>Use the <strong>Start your matter</strong> link from your email (do not shorten the URL).</li>
          <li>
            <Link href={login}>Sign in</Link> with your checkout email.
          </li>
          <li>
            <Link href={`/${locale}/forgot-password`}>Reset or set your password</Link> on the Claro sign-in site (six-digit code by
            email — no PropelAuth redirect).
          </li>
          <li>
            Contact support with your <strong>order number</strong> and checkout email if it still fails.
          </li>
        </ol>
        <p>
          <Link className="portal-signin" href="/">
            Home
          </Link>
        </p>
      </div>
    </main>
  );
}
