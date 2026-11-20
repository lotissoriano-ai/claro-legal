"use client";

import Link from "next/link";
import { useState } from "react";

function readFieldErrors(payload: Record<string, unknown>): string[] {
  const block = payload.user_facing_errors;
  if (block && typeof block === "object") {
    return Object.values(block as Record<string, string>);
  }
  const single = payload.user_facing_error;
  return typeof single === "string" ? [single] : [];
}

export function ForgotPasswordForm({ locale }: { locale: string }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submitEmail(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setErrors([]);
    setMessage(null);
    try {
      const response = await fetch("/api/auth/forgot-password", {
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
      setMessage(
        typeof payload.message === "string"
          ? payload.message
          : "If this email is registered, check your inbox for a reset link from PropelAuth.",
      );
      setDone(true);
      setPending(false);
    } catch {
      setMessage("We could not reach the server. Check your connection and try again.");
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="signin-form">
        <p className="signin-message">{message}</p>
        <p className="qa-note">
          After you set a new password, use the same email on{" "}
          <Link href={`/${locale}/sign-in?login_hint=${encodeURIComponent(email.trim())}`}>sign in</Link>. If you are
          already signed in on the PropelAuth page, you may land on your dashboard automatically.
        </p>
        <p className="signin-meta">
          <Link href={`/${locale}/sign-in`}>Back to sign in</Link>
        </p>
      </div>
    );
  }

  return (
    <form className="signin-form" onSubmit={(event) => void submitEmail(event)}>
      <p className="qa-note">
        Enter the email for your Claro Legal account. PropelAuth will email a reset link. Open the link, update your
        password on the secure sign-in site, then sign in here.
      </p>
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
        {pending ? "Sending link…" : "Continue"}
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