import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default async function ForgotPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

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
            <h2 className="signin-title">Reset password</h2>
          </div>
          <div className="panel-body">
            <ForgotPasswordForm locale={locale} />
            <p className="signin-meta">
              <Link href={`/${locale}/sign-in`}>Back to sign in</Link>
              {" · "}
              <Link href="/">Back to home</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}