import Link from "next/link";
import { ClaroBrand } from "@/components/brand/ClaroBrand";
import { signInPath } from "@/lib/signIn";

type SupportAccessPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SupportAccessPage({ params }: SupportAccessPageProps) {
  const { locale } = await params;
  const login = signInPath(locale, `/${locale}/dashboard`);

  return (
    <div className="app-bg">
    <main className="portal launch-page">
      <header className="portal-header">
        <ClaroBrand href="/" />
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
            <Link href={`/${locale}/forgot-password`}>Reset or set your password</Link> — PropelAuth emails a secure reset link.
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
    </div>
  );
}
