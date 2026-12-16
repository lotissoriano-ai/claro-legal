"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthValidatedInput } from "@/components/auth/AuthValidatedInput";
import { forgotPasswordCopy } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";

function readFieldErrors(payload: Record<string, unknown>): string[] {
  const block = payload.user_facing_errors;
  if (block && typeof block === "object") {
    return Object.values(block as Record<string, string>);
  }
  const single = payload.user_facing_error;
  return typeof single === "string" ? [single] : [];
}

export function ForgotPasswordForm({ locale }: { locale: string }) {
  const copy = forgotPasswordCopy(languageOf(locale));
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
        body: JSON.stringify({ email: email.trim(), locale }),
      });
      const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      if (!response.ok) {
        setErrors(readFieldErrors(payload).length > 0 ? readFieldErrors(payload) : [copy.errors.generic]);
        setPending(false);
        return;
      }
      setMessage(
        typeof payload.message === "string" ? payload.message : copy.successDefault,
      );
      setDone(true);
      setPending(false);
    } catch {
      setMessage(copy.errors.network);
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="signin-form">
        <p className="signin-message">{message}</p>
        <p className="qa-note">
          {copy.successHintBefore}{" "}
          <Link href={`/${locale}/sign-in?login_hint=${encodeURIComponent(email.trim())}`}>
            {copy.successHintSignIn}
          </Link>
          {copy.successHintAfter}
        </p>
        <p className="signin-meta">
          <Link href={`/${locale}/sign-in`}>{copy.backSignIn}</Link>
        </p>
      </div>
    );
  }

  return (
    <form className="signin-form" onSubmit={(event) => void submitEmail(event)}>
      <p className="qa-note">{copy.intro}</p>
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
      <button className="btn btn--primary signin-submit" type="submit" disabled={pending}>
        {pending ? copy.submitting : copy.submit}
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