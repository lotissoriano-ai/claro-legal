"use client";

import { useUser } from "@propelauth/nextjs/client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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

  function goToApp() {
    if (redirecting.current) {
      return;
    }
    redirecting.current = true;
    const target =
      returnToPath.startsWith("/") && !returnToPath.startsWith("//")
        ? returnToPath
        : `/${locale}/dashboard`;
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
          setMessage("Sign-in succeeded but the session could not be started. Try again or contact support.");
          setPending(false);
          return;
        }
        if (response.status >= 500) {
          setMessage(
            "Sign-in is temporarily unavailable. Clear cookies for this site and try again, or contact support.",
          );
          setPending(false);
          return;
        }
        const lines = readErrors(payload);
        setErrors(lines.length > 0 ? lines : ["We could not sign you in. Check your email and password."]);
        setPending(false);
        return;
      }

      if (payload.login_state === FINISHED) {
        goToApp();
        return;
      }

      if (payload.login_state === "TwoFactorRequired") {
        setMessage("This account needs two-factor authentication. Use the PropelAuth sign-in link from your email, or contact support.");
        setPending(false);
        return;
      }

      setMessage(
        payload.login_state
          ? `Sign-in needs another step (${payload.login_state}). If this keeps happening, contact support.`
          : "Sign-in did not finish. Try again or contact support.",
      );
      setPending(false);
    } catch {
      setMessage("We could not reach the sign-in service. Check your connection and try again.");
      setPending(false);
    }
  }

  return (
    <form className="signin-form" onSubmit={(event) => void submit(event)}>
      <label>
        Email
        <input
          type="email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>
      <button className="btn btn--primary signin-submit" type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <div className="signin-footer-links">
        <Link href={forgotPasswordPath(locale)}>Forgot password</Link>
        <Link href="/">Back to home</Link>
      </div>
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