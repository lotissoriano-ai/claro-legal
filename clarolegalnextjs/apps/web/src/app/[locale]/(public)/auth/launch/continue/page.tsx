import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signInPath } from "@/lib/signIn";

const HANDOFF = "claro_launch_handoff";
const HINT = "claro_launch_hint";
const RESET_SENT = "claro_launch_reset_sent";

type ContinuePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LaunchContinuePage({ params }: ContinuePageProps) {
  const { locale } = await params;
  const jar = await cookies();
  const handoff = jar.get(HANDOFF)?.value === "1";
  if (!handoff) {
    redirect(`/${locale}/auth/launch`);
  }
  const hint = jar.get(HINT)?.value?.trim() ?? "";
  const resetSent = jar.get(RESET_SENT)?.value === "1";
  for (const name of [HANDOFF, HINT, RESET_SENT]) {
    jar.delete(name);
  }

  const returnTo = `/${locale}/dashboard`;
  const signIn = signInPath(locale, returnTo, hint || undefined);

  return (
    <main className="portal launch-page">
      <header className="portal-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            C
          </div>
          <div>
            <div className="brand-name">Claro Legal</div>
            <div className="brand-tagline">Purchase confirmed</div>
          </div>
        </div>
      </header>
      <div className="portal-hero">
        <h1>Continue to your workspace</h1>
        <p>
          Your purchase is linked to this sign-in link.
          {resetSent
            ? " Check your email for account setup instructions, or reset your password on Claro below."
            : " If you are new, reset your password below or sign in with the email you used at checkout."}
        </p>
        <p>
          <Link className="portal-signin" href={signIn}>
            Sign in to Claro Legal
          </Link>
        </p>
        <p className="portal-note">
          New here or no password yet?{" "}
          <Link className="portal-signin portal-signin--quiet" href={`/${locale}/forgot-password`}>
            Reset or set your password
          </Link>
        </p>
        <p>
          <Link className="portal-signin portal-signin--quiet" href={`/${locale}/support/access`}>
            Paid but can&apos;t get in
          </Link>
        </p>
      </div>
    </main>
  );
}
