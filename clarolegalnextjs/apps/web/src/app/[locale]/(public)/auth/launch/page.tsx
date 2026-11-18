import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { consumeLaunchToken } from "@/lib/launch";
import { hostedForgotPasswordUrl } from "@/lib/propelauthHosted";
import { signInPath } from "@/lib/signIn";

type LaunchPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

function LaunchError({ title, message, locale }: { title: string; message: string; locale: string }) {
  const forgot = hostedForgotPasswordUrl();
  return (
    <main className="portal launch-page">
      <header className="portal-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            C
          </div>
          <div>
            <div className="brand-name">Claro Legal</div>
            <div className="brand-tagline">Clarity in legal paperwork</div>
          </div>
        </div>
      </header>
      <div className="portal-hero">
        <h1>{title}</h1>
        <p>{message}</p>
        <p className="portal-note">
          If you already completed payment, see{" "}
          <Link href={`/${locale}/support/access`}>paid but can&apos;t get in</Link> or contact support with your order
          email.
        </p>
        <p>
          <Link className="portal-signin" href={signInPath(locale, `/${locale}/dashboard`)}>
            Sign in
          </Link>
          {forgot ? (
            <>
              {" · "}
              <a className="portal-signin portal-signin--quiet" href={forgot} rel="noopener noreferrer">
                Forgot password
              </a>
            </>
          ) : null}
          {" · "}
          <Link className="portal-signin portal-signin--quiet" href="/">
            Home
          </Link>
        </p>
      </div>
    </main>
  );
}

export default async function LaunchPage({ params, searchParams }: LaunchPageProps) {
  const { locale } = await params;
  const { token } = await searchParams;

  if (!token?.trim()) {
    return (
      <LaunchError
        locale={locale}
        title="Link incomplete"
        message="This page needs the sign-in link from your purchase email. Open the full link or request a new one from support."
      />
    );
  }

  const result = await consumeLaunchToken(token);
  if (!result.ok) {
    const title =
      result.code === "TOKEN_EXPIRED"
        ? "Link expired"
        : result.code === "TOKEN_ALREADY_USED"
          ? "Link already used"
          : result.code === "ENTITLEMENT_INACTIVE"
            ? "Access no longer active"
            : "Could not open your workspace";
    return <LaunchError locale={locale} title={title} message={result.message} />;
  }

  const jar = await cookies();
  const opts = { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: 300 };
  jar.set("claro_launch_handoff", "1", opts);
  if (result.grantee_email) {
    jar.set("claro_launch_hint", result.grantee_email, opts);
  }
  if (result.password_reset_email_sent) {
    jar.set("claro_launch_reset_sent", "1", opts);
  }
  redirect(`/${locale}/auth/launch/continue`);
}
