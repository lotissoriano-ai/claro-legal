import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { forgotPasswordCopy, PublicPortalHeader } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";

export default async function ForgotPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = forgotPasswordCopy(languageOf(locale));

  return (
    <div className="app-bg">
      <main className="portal signin-page">
        <PublicPortalHeader homeHref="/" variant="signin" />
        <section className="panel signin-panel">
          <div className="panel-header">
            <h2 className="signin-title">{copy.title}</h2>
          </div>
          <div className="panel-body">
            <ForgotPasswordForm locale={locale} />
            <p className="signin-meta">
              <Link href={`/${locale}/sign-in`}>{copy.backSignIn}</Link>
              {" · "}
              <Link href="/">{copy.backHome}</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}