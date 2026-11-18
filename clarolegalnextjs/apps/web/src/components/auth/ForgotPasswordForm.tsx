"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Step = "email" | "code" | "password" | "done";

function readFieldErrors(payload: Record<string, unknown>): string[] {
  const block = payload.user_facing_errors;
  if (block && typeof block === "object") {
    return Object.values(block as Record<string, string>);
  }
  const single = payload.user_facing_error;
  return typeof single === "string" ? [single] : [];
}

export function ForgotPasswordForm({ locale }: { locale: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);

  async function submitEmail(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setErrors([]);
    setMessage(null);
    setDevCode(null);
    try {
      const response = await fetch("/api/auth/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim() }),
      });
      const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      if (!response.ok) {
        setErrors(readFieldErrors(payload).length > 0 ? readFieldErrors(payload) : ["We could not continue. Try again."]);
        setPending(false);
        return;
      }
      const hint = typeof payload.dev_code === "string" ? payload.dev_code : null;
      if (hint) {
        setDevCode(hint);
      }
      setMessage(
        typeof payload.message === "string"
          ? payload.message
          : "If this email is registered, we sent a six-digit code. Enter it below.",
      );
      setStep("code");
      setPending(false);
    } catch {
      setMessage("We could not reach the server. Check your connection and try again.");
      setPending(false);
    }
  }

  async function submitCode(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setErrors(["Enter the six-digit code from your email."]);
      return;
    }
    setErrors([]);
    setStep("password");
  }

  async function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setErrors([]);
    setMessage(null);
    try {
      const response = await fetch("/api/auth/password-reset/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim(),
          password,
          confirm_password: confirm,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      if (!response.ok) {
        setErrors(readFieldErrors(payload).length > 0 ? readFieldErrors(payload) : ["We could not reset your password."]);
        setPending(false);
        return;
      }
      setStep("done");
      setMessage("Your password was updated. Sign in with your new password.");
      setPending(false);
      window.setTimeout(() => {
        router.push(`/${locale}/sign-in?login_hint=${encodeURIComponent(email.trim())}&reset=ok`);
      }, 1200);
    } catch {
      setMessage("We could not reach the server. Try again.");
      setPending(false);
    }
  }

  if (step === "done") {
    return (
      <div className="signin-form">
        <p className="signin-message">{message}</p>
        <p className="signin-meta">
          <Link href={`/${locale}/sign-in`}>Go to sign in</Link>
        </p>
      </div>
    );
  }

  if (step === "email") {
    return (
      <form className="signin-form" onSubmit={(event) => void submitEmail(event)}>
        <p className="qa-note">Enter the email for your Claro Legal account. We will send a six-digit code — stay on this page to enter it.</p>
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
        <button className="btn btn--primary signin-submit" type="submit" disabled={pending}>
          {pending ? "Sending code…" : "Continue"}
        </button>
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

  if (step === "code") {
    return (
      <form className="signin-form" onSubmit={(event) => void submitCode(event)}>
        <p className="qa-note">{message ?? "Enter the six-digit code we sent to your email."}</p>
        {devCode ? (
          <p className="signin-message">
            Your verification code (local — email not configured): <strong>{devCode}</strong>
          </p>
        ) : (
          <p className="qa-note">No code on screen? Set <code>RESEND_API_KEY</code> in <code>.env</code> for email delivery, or run on localhost without Resend.</p>
        )}
        <label>
          Verification code
          <input
            type="text"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            required
          />
        </label>
        <button className="btn btn--primary signin-submit" type="submit">
          Continue
        </button>
        <p className="signin-meta">
          <button type="button" className="signin-link-btn" onClick={() => setStep("email")}>
            Use a different email
          </button>
        </p>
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

  return (
    <form className="signin-form" onSubmit={(event) => void submitPassword(event)}>
      <p className="qa-note">Choose a new password for <strong>{email.trim()}</strong>.</p>
      <label>
        New password
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />
      </label>
      <label>
        Confirm new password
        <input
          type="password"
          name="confirm_password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          minLength={8}
          required
        />
      </label>
      <button className="btn btn--primary signin-submit" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Reset password"}
      </button>
      <p className="signin-meta">
        <button type="button" className="signin-link-btn" onClick={() => setStep("code")}>
          Back to verification code
        </button>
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