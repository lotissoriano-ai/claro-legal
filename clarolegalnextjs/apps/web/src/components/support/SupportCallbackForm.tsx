"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { supportPublicCopy } from "@/modules/m4-locale/copy/supportPortal";
import { languageOf } from "@/lib/locale";

const TOPIC_KEYS = ["access", "questionnaire", "documents", "billing", "other"] as const;

const MATTER_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type SupportFieldKey = "message" | "phone" | "matter_id";

type FieldErrors = Partial<Record<SupportFieldKey, string>>;

function fieldDescribedBy(id: string, error?: string) {
  return error ? `${id}-error` : undefined;
}

function SupportLabel({
  label,
  htmlFor,
  error,
  reserveErrorSpace,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  /** Keeps paired row inputs aligned when only one side shows an error. */
  reserveErrorSpace?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={reserveErrorSpace ? "support-form__label--paired" : undefined}>
      {label}
      {children}
      {htmlFor && (error || reserveErrorSpace) ? (
        <span
          id={error ? `${htmlFor}-error` : undefined}
          className={[
            "support-form__error",
            reserveErrorSpace && !error ? "support-form__error--placeholder" : undefined,
          ]
            .filter(Boolean)
            .join(" ")}
          role={error ? "alert" : undefined}
          aria-hidden={error ? undefined : true}
        >
          {error || "\u00a0"}
        </span>
      ) : null}
    </label>
  );
}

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
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [reference, setReference] = useState<string | null>(null);

  function clearFieldError(field: SupportFieldKey) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setSubmitError(null);
  }

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (message.trim().length < 10) {
      errors.message = copy.validationMessage;
    }
    if (wantsCallback && contactPhone.trim().replace(/\D/g, "").length < 7) {
      errors.phone = copy.validationPhone;
    }
    const matter = matterField.trim();
    if (matter && !MATTER_UUID.test(matter)) {
      errors.matter_id = copy.validationMatterId;
    }
    return errors;
  }

  function focusFirstInvalid(errors: FieldErrors) {
    const order: SupportFieldKey[] = ["message", "phone", "matter_id"];
    const hit = order.find((key) => errors[key]);
    if (!hit) return;
    const idMap: Record<SupportFieldKey, string> = {
      message: "support-message",
      phone: "support-phone",
      matter_id: "support-matter-id",
    };
    document.getElementById(idMap[hit])?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      focusFirstInvalid(errors);
      return;
    }
    setFieldErrors({});
    if (!event.currentTarget.reportValidity()) {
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
        setSubmitError(body.error?.message ?? copy.errorGeneric);
        return;
      }
      if (body.reference_code) {
        setReference(body.reference_code);
      } else {
        setSubmitError(copy.errorGeneric);
      }
    } catch {
      setSubmitError(copy.errorGeneric);
    } finally {
      setBusy(false);
    }
  }

  if (reference) {
    return (
      <div className="support-success" role="status">
        <p className="qa-note support-success__title">{copy.successTitle}</p>
        <p className="support-success__body">{copy.successBody(reference)}</p>
        <p className="support-reference" aria-label="Reference number">
          {reference}
        </p>
      </div>
    );
  }

  return (
    <form className="signin-form support-form" onSubmit={onSubmit}>
      {submitError ? (
        <p className="signin-message signin-message--error" role="alert">
          {submitError}
        </p>
      ) : null}
      <label>
        {copy.topicLabel}
        <select
          id="support-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
        >
          {TOPIC_KEYS.map((key) => (
            <option key={key} value={key}>
              {copy.topics[key]}
            </option>
          ))}
        </select>
      </label>
      <div className="support-form__row">
        <label>
          {copy.nameLabel}
          <input
            id="support-name"
            type="text"
            autoComplete="name"
            maxLength={200}
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
          />
        </label>
        <SupportLabel label={copy.phoneLabel} htmlFor="support-phone" error={fieldErrors.phone}>
          <input
            id="support-phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            value={contactPhone}
            onChange={(e) => {
              setContactPhone(e.target.value);
              clearFieldError("phone");
            }}
            placeholder={copy.optionalPlaceholder}
            aria-invalid={fieldErrors.phone ? true : undefined}
            aria-describedby={fieldDescribedBy("support-phone", fieldErrors.phone)}
          />
        </SupportLabel>
      </div>
      <label>
        {copy.emailLabel}
        <input
          id="support-email"
          type="email"
          autoComplete="email"
          maxLength={320}
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          required
        />
      </label>
      <SupportLabel label={copy.messageLabel} htmlFor="support-message" error={fieldErrors.message}>
        <textarea
          id="support-message"
          rows={3}
          maxLength={4000}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            clearFieldError("message");
          }}
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={fieldDescribedBy("support-message", fieldErrors.message)}
          required
        />
      </SupportLabel>
      <fieldset className="support-form__optional">
        <legend className="support-form__optional-legend">{copy.optionalSectionTitle}</legend>
        {matterId ? (
          <label>
            {copy.orderLabel}
            <input
              type="text"
              maxLength={80}
              value={orderReference}
              onChange={(e) => setOrderReference(e.target.value)}
              placeholder={copy.orderPlaceholder}
            />
          </label>
        ) : (
          <div className="support-form__row">
            <SupportLabel label={copy.orderLabel} htmlFor="support-order-ref" reserveErrorSpace>
              <input
                id="support-order-ref"
                type="text"
                maxLength={80}
                value={orderReference}
                onChange={(e) => setOrderReference(e.target.value)}
                placeholder={copy.orderPlaceholder}
              />
            </SupportLabel>
            <SupportLabel
              label={copy.matterLabel}
              htmlFor="support-matter-id"
              error={fieldErrors.matter_id}
              reserveErrorSpace
            >
              <input
                id="support-matter-id"
                type="text"
                maxLength={36}
                value={matterField}
                onChange={(e) => {
                  setMatterField(e.target.value);
                  clearFieldError("matter_id");
                }}
                placeholder={copy.optionalPlaceholder}
                aria-invalid={fieldErrors.matter_id ? true : undefined}
                aria-describedby={fieldDescribedBy("support-matter-id", fieldErrors.matter_id)}
              />
            </SupportLabel>
          </div>
        )}
      </fieldset>
      <label className="support-form__check" htmlFor="support-wants-callback">
        <input
          id="support-wants-callback"
          type="checkbox"
          checked={wantsCallback}
          onChange={(e) => {
            setWantsCallback(e.target.checked);
            if (!e.target.checked) {
              clearFieldError("phone");
            }
          }}
        />
        <span className="support-form__callback-link">{copy.callbackLabel}</span>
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
          <span className="support-form__hint">{copy.callbackNoteHint}</span>
        </label>
      ) : null}
      <button className="btn btn--primary signin-submit" type="submit" disabled={busy}>
        {busy ? (
          <>
            <span className="signin-spinner" aria-hidden="true" />
            <span>{copy.submitting}</span>
          </>
        ) : (
          copy.submit
        )}
      </button>
    </form>
  );
}