"use client";

import { useRouter } from "next/navigation";
import { useRefreshAuth, useUser } from "@propelauth/nextjs/client";
import { useEffect, useState } from "react";
import { hostedForgotPasswordUrl } from "@/lib/propelauthHosted";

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
  const router = useRouter();
  const auth = useUser();
  const refreshAuth = useRefreshAuth();
  const [email, setEmail] = useState(loginHint ?? "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!auth.loading && auth.isLoggedIn) {
      router.replace(returnToPath);
      router.refresh();
    }
  }, [auth.loading, auth.isLoggedIn, returnToPath, router]);

  async function completeSession() {
    const userinfo = await fetch("/api/auth/userinfo", { credentials: "include", cache: "no-store" });
    if (!userinfo.ok) {
      setMessage("Sign-in succeeded but your session could not be confirmed. Try again.");
      setPending(false);
      return;
    }
    await refreshAuth();
    window.location.assign(returnToPath);
  }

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
        const lines = readErrors(payload);
        setErrors(lines.length > 0 ? lines : ["We could not sign you in. Check your email and password."]);
        setPending(false);
        return;
      }

      if (payload.login_state === FINISHED) {
        await completeSession();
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

  const forgot = hostedForgotPasswordUrl();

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
      <button className="btn btn--primary signin-submit" type="submit" disabled={pending || auth.loading}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      {forgot ? (
        <p className="signin-meta">
          <a href={forgot} rel="noopener noreferrer">
            Forgot password
          </a>
          {" · "}
          <a href={`/${locale}/support/access`}>Paid but can&apos;t get in?</a>
        </p>
      ) : null}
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