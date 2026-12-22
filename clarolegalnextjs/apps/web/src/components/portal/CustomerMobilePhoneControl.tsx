"use client";

import { useState, type FormEvent } from "react";
import { useAuthToast } from "@/components/auth/AuthToastProvider";

export type CustomerMobilePhoneLabels = {
  label: string;
  hint: string;
  placeholder: string;
  save: string;
  saved: string;
  error: string;
  invalid: string;
  clear: string;
};

function digitCount(value: string): number {
  return value.replace(/\D/g, "").length;
}

export function CustomerMobilePhoneControl({
  initial,
  labels,
}: {
  initial?: string | null;
  labels: CustomerMobilePhoneLabels;
}) {
  const { showAuthToast } = useAuthToast();
  const [value, setValue] = useState(initial?.trim() ?? "");
  const [savedValue, setSavedValue] = useState(initial?.trim() ?? "");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const dirty = value.trim() !== savedValue.trim();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError(null);
    const trimmed = value.trim();
    if (trimmed && (digitCount(trimmed) < 7 || digitCount(trimmed) > 15)) {
      setFieldError(labels.invalid);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/me/mobile-phone", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile_phone: trimmed || null }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as { code?: string };
        if (res.status === 422 || payload.code === "INVALID_PHONE") {
          setFieldError(labels.invalid);
        } else {
          showAuthToast(labels.error, "error");
        }
        return;
      }
      const payload = (await res.json()) as { mobile_phone?: string | null };
      const next = (payload.mobile_phone ?? "").trim();
      setValue(next);
      setSavedValue(next);
      showAuthToast(labels.saved, "success");
    } catch {
      showAuthToast(labels.error, "error");
    } finally {
      setBusy(false);
    }
  }

  function onClear() {
    setValue("");
    setFieldError(null);
  }

  return (
    <form className="portal-settings-mobile" onSubmit={(e) => void onSubmit(e)} noValidate>
      <label className="portal-settings-mobile__label" htmlFor="account-mobile-phone">
        {labels.label}
      </label>
      <div className="portal-settings-mobile__row">
        <input
          id="account-mobile-phone"
          className={`portal-settings-mobile__input${fieldError ? " portal-settings-mobile__input--error" : ""}`}
          type="tel"
          name="mobile_phone"
          autoComplete="tel"
          placeholder={labels.placeholder}
          value={value}
          disabled={busy}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby="account-mobile-phone-hint"
          onChange={(event) => {
            setValue(event.target.value);
            if (fieldError) {
              setFieldError(null);
            }
          }}
        />
        <div className="portal-settings-mobile__actions">
          {value.trim() ? (
            <button type="button" className="btn btn--ghost btn--small" disabled={busy} onClick={onClear}>
              {labels.clear}
            </button>
          ) : null}
          <button type="submit" className="btn btn--small" disabled={busy || !dirty}>
            {labels.save}
          </button>
        </div>
      </div>
      <p id="account-mobile-phone-hint" className="portal-settings-mobile__hint">
        {fieldError ? <span className="portal-settings-mobile__error">{fieldError}</span> : labels.hint}
      </p>
    </form>
  );
}