"use client";

import { useUser } from "@propelauth/nextjs/client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AuthValidatedInput } from "@/components/auth/AuthValidatedInput";
import { signInCopy } from "@/modules/m4-locale";
import { languageOf, switchLocaleInPath } from "@/lib/locale";
import { persistGateLocale, syncGateLocaleToProfile } from "@/lib/localeGateClient";
import {
  browserPropelAuthPasswordLogin,
  usePropelAuthOnlyLogin,
} from "@/lib/propelauthBrowserLogin";
import {
  restorePropelAuthAppSession,
  startPropelAuthSilentSso,
  tryRestorePropelAuthAppSession,
} from "@/lib/propelAuthIdpRestore";
import { redirectWithAuthFlash, type AuthFlashKind } from "@/lib/authFlash";
import { forgotPasswordPath } from "@/lib/signIn";

type LoginSuccess = { login_state?: string; refresh_token?: string };
type LoginError = { error_code?: string; user_facing_error?: string; user_facing_errors?: Record<string, string> };

const FINISHED = "Finished";

function SignInBusyRow({ label }: { label: string }) {
  return (
    <p className="signin-meta signin-busy" role="status" aria-live="polite">
      <span className="signin-spinner" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}

function readErrors(payload: LoginError): string[] {
  if (payload.user_facing_errors) {
    return Object.values(payload.user_facing_errors);
  }
  if (payload.user_facing_error) {
    return [payload.user_facing_error];
  }
  return [];
}

async function appSessionActive(): Promise<boolean> {
  const session = await fetch("/api/auth/userinfo", { credentials: "include", cache: "no-store" });
  return session.ok;
}

export function SignInForm({
  locale,
  returnToPath,
  loginHint,
  skipAutoRedirect = false,
  restoreIdpOnMount = false,
  fallbackSilentSso = false,
}: {
  locale: string;
  returnToPath: string;
  loginHint?: string;
  skipAutoRedirect?: boolean;
  /** Try PropelAuth login_state → bind-session on mount. */
  restoreIdpOnMount?: boolean;
  /** If bind fails, use /api/auth/login?sso=1 (silent when IdP session exists). */
  fallbackSilentSso?: boolean;
}) {
  const auth = useUser();
  const redirecting = useRef(false);
  const idpRestoreTried = useRef(false);
  const [email, setEmail] = useState(loginHint ?? "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [idpRestorePending, setIdpRestorePending] = useState(restoreIdpOnMount);
  const copy = signInCopy(languageOf(locale));

  async function goToApp(flash: AuthFlashKind = "signed_in") {
    if (redirecting.current) {
      return;
    }
    redirecting.current = true;
    const lang = languageOf(locale);
    try {
      await persistGateLocale(lang);
    } catch {
      /* proceed with URL locale */
    }
    await syncGateLocaleToProfile(lang);
    const raw =
      returnToPath.startsWith("/") && !returnToPath.startsWith("//")
        ? returnToPath
        : `/${locale}`;
    const target = switchLocaleInPath(raw, lang);
    redirectWithAuthFlash(target, flash);
  }

  function finishViaPropelAuthAuthorize() {
    redirecting.current = true;
    const lang = languageOf(locale);
    const returnTo = switchLocaleInPath(returnToPath, lang);
    void persistGateLocale(lang)
      .catch(() => {})
      .finally(() => {
        startPropelAuthSilentSso(returnTo, email.trim() || loginHint);
      });
  }

  useEffect(() => {
    if (skipAutoRedirect || auth.loading || !auth.isLoggedIn) {
      return;
    }
    let cancelled = false;
    void (async () => {
      if (!cancelled && (await appSessionActive())) {
        void goToApp();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [skipAutoRedirect, auth.loading, auth.isLoggedIn, locale, returnToPath]);

  useEffect(() => {
    if (!restoreIdpOnMount || skipAutoRedirect || idpRestoreTried.current) {
      setIdpRestorePending(false);
      return;
    }
    idpRestoreTried.current = true;
    let cancelled = false;
    void (async () => {
      const outcome = await tryRestorePropelAuthAppSession();
      if (cancelled) {
        return;
      }
      if (outcome.kind === "restored") {
        void goToApp("signed_in_sso");
        return;
      }
      if (outcome.kind === "bind_failed") {
        finishViaPropelAuthAuthorize();
        return;
      }
      if (fallbackSilentSso) {
        finishViaPropelAuthAuthorize();
        return;
      }
      setIdpRestorePending(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [restoreIdpOnMount, skipAutoRedirect, fallbackSilentSso, returnToPath, loginHint]);

  async function serverPasswordFallback() {
    const response = await fetch("/api/auth/password-login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const payload = (await response.json().catch(() => ({}))) as LoginSuccess & LoginError & {
      error?: string;
    };

    if (!response.ok) {
      if (payload.error === "session_refresh_failed" || payload.error === "missing_refresh_token") {
        setMessage(copy.errors.sessionFailed);
        return;
      }
      if (response.status >= 500) {
        setMessage(copy.errors.unavailable);
        return;
      }
      const lines = readErrors(payload);
      setErrors(lines.length > 0 ? lines : [copy.errors.credentials]);
      return;
    }

    if (payload.login_state === FINISHED) {
      if (await appSessionActive()) {
        void goToApp();
        return;
      }
      finishViaPropelAuthAuthorize();
      return;
    }

    if (payload.login_state === "TwoFactorRequired") {
      setMessage(copy.errors.twoFactor);
      return;
    }

    setMessage(
      payload.login_state ? copy.errors.extraStep(payload.login_state) : copy.errors.incomplete,
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setErrors([]);
    setMessage(null);
    try {
      const browserLogin = await browserPropelAuthPasswordLogin(email, password);

      if (browserLogin.ok) {
        if (await restorePropelAuthAppSession()) {
          void goToApp();
          return;
        }
        finishViaPropelAuthAuthorize();
        return;
      }

      const payload = browserLogin.payload as LoginError;
      const lines = readErrors(payload);

      if (browserLogin.loginState === "TwoFactorRequired") {
        setMessage(copy.errors.twoFactor);
        setPending(false);
        return;
      }

      if (lines.length > 0) {
        setErrors(lines);
        setPending(false);
        return;
      }

      if (!usePropelAuthOnlyLogin()) {
        await serverPasswordFallback();
        setPending(false);
        return;
      }

      setErrors(lines.length > 0 ? lines : [copy.errors.credentials]);
      setPending(false);
    } catch {
      if (!usePropelAuthOnlyLogin()) {
        try {
          await serverPasswordFallback();
        } catch {
          setMessage(copy.errors.network);
        }
        setPending(false);
        return;
      }
      setMessage(copy.errors.network);
      setPending(false);
    }
  }

  async function useExistingIdpSession() {
    setPending(true);
    setMessage(null);
    setErrors([]);
    const outcome = await tryRestorePropelAuthAppSession();
    if (outcome.kind === "restored") {
      void goToApp("signed_in_sso");
      return;
    }
    if (outcome.kind === "bind_failed") {
      finishViaPropelAuthAuthorize();
      return;
    }
    setMessage(copy.errors.credentials);
    setPending(false);
  }

  return (
    <>
      <p className="signin-meta">
        <button type="button" className="admin-link link-button" disabled={pending || idpRestorePending} onClick={() => void useExistingIdpSession()}>
          {copy.ssoLink}
        </button>
      </p>
      {idpRestorePending ? <SignInBusyRow label={copy.submitting} /> : null}
      <form className="signin-form" onSubmit={(event) => void submit(event)}>
        <label>
          {copy.email}
          <AuthValidatedInput
            locale={locale}
            field="email"
            name="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          {copy.password}
          <AuthValidatedInput
            locale={locale}
            field="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button className="btn btn--primary signin-submit" type="submit" disabled={pending || idpRestorePending}>
          {pending ? (
            <>
              <span className="signin-spinner signin-spinner--inverted" aria-hidden="true" />
              {copy.submitting}
            </>
          ) : (
            copy.submit
          )}
        </button>
        <p className="signin-meta">
          <Link href={forgotPasswordPath(locale)}>{copy.forgotPassword}</Link>
        </p>
        {message ? <p className="signin-message">{message}</p> : null}
        {errors.length > 0 ? (
          <ul className="signin-errors">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : null}
      </form>
    </>
  );
}