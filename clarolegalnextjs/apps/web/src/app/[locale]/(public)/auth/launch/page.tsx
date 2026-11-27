import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { consumeLaunchToken } from "@/lib/launch";
import { signInPath } from "@/lib/signIn";
import { languageOf } from "@/lib/locale";
import { INITIAL_LOCALE_COOKIE } from "@/lib/initialLocale";
import {
  launchCopy,
  launchErrorMessage,
  launchErrorTitle,
} from "@/modules/m4-locale/copy/launchCopy";

type LaunchPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

function LaunchError({ title, message, locale }: { title: string; message: string; locale: string }) {
  const language = languageOf(locale);
  const copy = launchCopy(language);
  return (
    <main className="portal launch-page">
      <header className="portal-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            C
          </div>
          <div>
            <div className="brand-name">Claro Legal</div>
            <div className="brand-tagline">{language === "es" ? "Claridad en trámites legales" : "Clarity in legal paperwork"}</div>
          </div>
        </div>
      </header>
      <div className="portal-hero">
        <h1>{title}</h1>
        <p>{message}</p>
        <p className="portal-note">
          {language === "es" ? "Si ya completó el pago, consulte " : "If you already completed payment, see "}
          <Link href={`/${locale}/support/access`}>{copy.supportHint}</Link>
          {language === "es" ? " o contacte soporte con el correo del pedido." : " or contact support with your order email."}
        </p>
        <p>
          <Link className="portal-signin" href={signInPath(locale, `/${locale}/dashboard`)}>
            {copy.signIn}
          </Link>
          {" · "}
          <Link className="portal-signin portal-signin--quiet" href={`/${locale}/forgot-password`}>
            {copy.forgotPassword}
          </Link>
          {" · "}
          <Link className="portal-signin portal-signin--quiet" href="/">
            {copy.home}
          </Link>
        </p>
      </div>
    </main>
  );
}

export default async function LaunchPage({ params, searchParams }: LaunchPageProps) {
  const { locale } = await params;
  const { token } = await searchParams;
  const language = languageOf(locale);

  if (!token?.trim()) {
    const copy = launchCopy(language);
    return <LaunchError locale={locale} title={copy.incompleteTitle} message={copy.incompleteMessage} />;
  }

  const result = await consumeLaunchToken(token);
  if (!result.ok) {
    return (
      <LaunchError
        locale={locale}
        title={launchErrorTitle(result.code, language)}
        message={launchErrorMessage(result.code, result.message, language)}
      />
    );
  }

  const jar = await cookies();
  const opts = { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: 300 };
  const localeOpts = { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 24 * 30 };
  jar.set("claro_launch_handoff", "1", opts);
  jar.set(INITIAL_LOCALE_COOKIE, language, localeOpts);
  if (result.grantee_email) {
    jar.set("claro_launch_hint", result.grantee_email, opts);
  }
  if (result.password_reset_email_sent) {
    jar.set("claro_launch_reset_sent", "1", opts);
  }
  redirect(`/${locale}/auth/launch/continue`);
}