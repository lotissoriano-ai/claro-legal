"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { supportPublicCopy } from "@/modules/m4-locale/copy/supportPortal";
import { languageOf } from "@/lib/locale";

const TOPIC_KEYS = ["access", "questionnaire", "documents", "billing", "other"] as const;

export function SupportCallbackForm({
  locale,
  sourcePortal,
  defaultEmail,
  defaultName,
  matterId,
}: {
  locale: string;
  sourcePortal: "public" | "client" | "firm";
  defaultEmail?: string;
  defaultName?: string;
  matterId?: string;
}) {
  const lang = languageOf(locale);
  const copy = supportPublicCopy(lang);
  const [topic, setTopic] = useState<string>("access");
  const [contactName, setContactName] = useState(defaultName ?? "");
  const [contactEmail, setContactEmail] = useState(defaultEmail ?? "");
  const [contactPhone, setContactPhone] = useState("");
  const [message, setMessage] = useState("");
  const [orderReference, setOrderReference] = useState("");
  const [matterField, setMatterField] = useState(matterId ?? "");
  const [wantsCallback, setWantsCallback] = useState(false);
  const [callbackNote, setCallbackNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!TOPIC_KEYS.includes(topic as (typeof TOPIC_KEYS)[number])) {
      setError(copy.validationTopic);
      return;
    }
    if (!contactEmail.includes("@")) {
      setError(copy.validationEmail);
      return;
    }
    if (message.trim().length < 10) {
      setError(copy.validationMessage);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/support/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-claro-csrf": "1" },
        body: JSON.stringify({
          topic,
          contact_name: contactName.trim(),
          contact_email: contactEmail.trim(),
          contact_phone: contactPhone.trim() || undefined,
          message: message.trim(),
          order_reference: orderReference.trim() || undefined,
          matter_id: matterField.trim() || undefined,
          wants_callback: wantsCallback,
          callback_note: wantsCallback ? callbackNote.trim() || undefined : undefined,
          locale,
          source_portal: sourcePortal,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        reference_code?: string;
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(body.error?.message ?? copy.errorGeneric);
        return;
      }
      if (body.reference_code) {
        setReference(body.reference_code);
      } else {
        setError(copy.errorGeneric);
      }
    } catch {
      setError(copy.errorGeneric);
    } finally {
      setBusy(false);
    }
  }

  if (reference) {
    return (
      <div className="portal-hero" style={{ maxWidth: "36rem", margin: "0 auto" }}>
        <h1>{copy.successTitle}</h1>
        <p>{copy.successBody(reference)}</p>
        <p>
          <Link className="portal-signin" href={`/${locale}`}>
            Home
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form className="signin-form support-form" onSubmit={onSubmit}>
      <p className="timeline-meta" style={{ marginBottom: "1rem" }}>
        <Link className="admin-link" href={`/${locale}/support/access`}>
          {copy.accessLink}
        </Link>
      </p>
      {error ? <p className="signin-message">{error}</p> : null}
      <label>
        {copy.topicLabel}
        <select value={topic} onChange={(e) => setTopic(e.target.value)} required>
          {TOPIC_KEYS.map((key) => (
            <option key={key} value={key}>
              {copy.topics[key]}
            </option>
          ))}
        </select>
      </label>
      <label>
        {copy.nameLabel}
        <input
          type="text"
          autoComplete="name"
          maxLength={200}
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          required
        />
      </label>
      <label>
        {copy.emailLabel}
        <input
          type="email"
          autoComplete="email"
          maxLength={320}
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          required
        />
      </label>
      <label>
        {copy.phoneLabel}
        <input
          type="tel"
          autoComplete="tel"
          maxLength={40}
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
        />
        <span className="timeline-meta">{copy.phoneHint}</span>
      </label>
      <label>
        {copy.messageLabel}
        <textarea
          rows={5}
          maxLength={4000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </label>
      <label>
        {copy.orderLabel}
        <input
          type="text"
          maxLength={80}
          value={orderReference}
          onChange={(e) => setOrderReference(e.target.value)}
        />
        <span className="timeline-meta">{copy.orderHint}</span>
      </label>
      {!matterId ? (
        <label>
          {copy.matterLabel}
          <input
            type="text"
            maxLength={36}
            value={matterField}
            onChange={(e) => setMatterField(e.target.value)}
          />
        </label>
      ) : null}
      <label style={{ display: "flex", gap: "0.5rem", alignItems: "center", fontWeight: 600 }}>
        <input
          type="checkbox"
          checked={wantsCallback}
          onChange={(e) => setWantsCallback(e.target.checked)}
        />
        <span>{copy.callbackLabel}</span>
      </label>
      {wantsCallback ? (
        <label>
          {copy.callbackNoteLabel}
          <input
            type="text"
            maxLength={300}
            value={callbackNote}
            onChange={(e) => setCallbackNote(e.target.value)}
          />
          <span className="timeline-meta">{copy.callbackNoteHint}</span>
        </label>
      ) : null}
      <button className="btn btn--primary" type="submit" disabled={busy}>
        {busy ? copy.submitting : copy.submit}
      </button>
    </form>
  );
}