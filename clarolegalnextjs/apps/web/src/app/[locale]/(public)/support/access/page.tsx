import Link from "next/link";
import { PublicPortalHeader } from "@/modules/m4-locale";
import { signInPath } from "@/lib/signIn";
import { languageOf } from "@/lib/locale";
import { supportPublicCopy } from "@/modules/m4-locale/copy/supportPortal";

type SupportAccessPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SupportAccessPage({ params }: SupportAccessPageProps) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const copy = supportPublicCopy(lang);
  const login = signInPath(locale, `/${locale}/dashboard`);
  const title = lang === "es" ? "¿Pagó y no puede entrar?" : "Paid but can't get in?";
  const intro =
    lang === "es"
      ? "Si ya se procesó el pago, el acceso puede tardar un minuto. Use el enlace completo del pedido o inicie sesión con el mismo correo del checkout."
      : "If your card was charged, your access may take a minute after checkout. Open the full link from your order confirmation, or sign in with the same email used at checkout.";

  return (
    <div className="app-bg">
      <main className="portal signin-page support-page">
        <PublicPortalHeader homeHref={`/${locale}`} variant="signin" />
        <section className="panel signin-panel support-panel">
          <div className="panel-header">
            <h2 className="signin-title">{title}</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">{intro}</p>
            <ol className="support-access-steps">
              <li>
                {lang === "es" ? (
                  <>
                    Use el enlace <strong>Start your matter</strong> del correo (no acorte la URL).
                  </>
                ) : (
                  <>
                    Use the <strong>Start your matter</strong> link from your email (do not shorten the URL).
                  </>
                )}
              </li>
              <li>
                <Link href={login}>{lang === "es" ? "Inicie sesión" : "Sign in"}</Link>{" "}
                {lang === "es" ? "con el correo del checkout." : "with your checkout email."}
              </li>
              <li>
                <Link href={`/${locale}/forgot-password`}>
                  {lang === "es" ? "Restablezca o configure su contraseña" : "Reset or set your password"}
                </Link>
                {" — "}
                {lang === "es"
                  ? "PropelAuth envía un enlace seguro."
                  : "PropelAuth emails a secure reset link."}
              </li>
              <li>
                <Link href={`/${locale}/support/request`}>
                  {lang === "es" ? "Envíe una solicitud de soporte" : "Submit a support request"}
                </Link>{" "}
                {lang === "es"
                  ? "con el número de pedido y el correo del checkout si aún falla."
                  : "with your order number and checkout email if it still fails."}
              </li>
            </ol>
            <p className="signin-meta">
              <Link href={`/${locale}/support/request`}>{copy.pageTitle}</Link>
              {" · "}
              <Link href={`/${locale}`}>{copy.backHome}</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}