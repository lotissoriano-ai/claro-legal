"use client";

import { useUser } from "@propelauth/nextjs/client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AuthValidatedInput } from "@/components/auth/AuthValidatedInput";
import { signInCopy } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";
import { forgotPasswordPath } from "@/lib/signIn";

type LoginSuccess = { login_state?: string; refresh_token?: string };
type LoginError = { error_code?: string; user_facing_error?: string; user_facing_errors?: Record<string, string> };

const FINISHED = "Finished";

function readErrors(payload: LoginError): string[] {
  if (payload.user_facing_errors) {
    return Object.values(payload.user_facing_errors);
  }
  if (payload.user_facing_error) {
    return [payload.user_facing_error];
  }
  return [];
}

export function SignInForm({
  locale,
  returnToPath,
  loginHint,
}: {
  locale: string;
  returnToPath: string;
  loginHint?: string;
}) {
  const auth = useUser();
  const redirecting = useRef(false);
  const [email, setEmail] = useState(loginHint ?? "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const copy = signInCopy(languageOf(locale));

  function goToApp() {
    if (redirecting.current) {
      return;
    }
    redirecting.current = true;
    const target =
      returnToPath.startsWith("/") && !returnToPath.startsWith("//")
        ? returnToPath
        : `/${locale}`;
    window.location.replace(target);
  }

  useEffect(() => {
    if (!auth.loading && auth.isLoggedIn) {
      goToApp();
    }
  }, [auth.loading, auth.isLoggedIn, locale, returnToPath]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setErrors([]);
    setMessage(null);
    try {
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
          setPending(false);
          return;
        }
        if (response.status >= 500) {
          setMessage(copy.errors.unavailable);
          setPending(false);
          return;
        }
        const lines = readErrors(payload);
        setErrors(lines.length > 0 ? lines : [copy.errors.credentials]);
        setPending(false);
        return;
      }

      if (payload.login_state === FINISHED) {
        const sessionCheck = await fetch("/api/auth/userinfo", {
          credentials: "include",
          cache: "no-store",
        });
        if (!sessionCheck.ok) {
          const bind = await fetch("/api/auth/bind-session", {
            method: "POST",
            credentials: "include",
            cache: "no-store",
          });
          if (!bind.ok) {
            setMessage(copy.errors.sessionBrowser);
            setPending(false);
            return;
          }
        }
        goToApp();
        return;
      }

      if (payload.login_state === "TwoFactorRequired") {
        setMessage(copy.errors.twoFactor);
        setPending(false);
        return;
      }

      setMessage(
        payload.login_state ? copy.errors.extraStep(payload.login_state) : copy.errors.incomplete,
      );
      setPending(false);
    } catch {
      setMessage(copy.errors.network);
      setPending(false);
    }
  }

  return (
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
      <button className="btn btn--primary signin-submit" type="submit" disabled={pending}>
        {pending ? copy.submitting : copy.submit}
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
  );
}