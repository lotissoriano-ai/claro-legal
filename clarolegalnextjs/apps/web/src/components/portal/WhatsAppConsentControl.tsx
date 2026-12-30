"use client";

import { useCallback, useEffect, useState } from "react";
import type { WhatsappSettingsCopy } from "@/modules/m4-locale";

type ConsentStatus = "none" | "pending" | "opted_in" | "opted_out";

type ConsentState = {
  status: ConsentStatus;
  mobile_phone: string | null;
};

function statusLabel(status: ConsentStatus, copy: WhatsappSettingsCopy): string {
  switch (status) {
    case "pending":
      return copy.statusPending;
    case "opted_in":
      return copy.statusOptedIn;
    case "opted_out":
      return copy.statusOptedOut;
    default:
      return copy.statusNone;
  }
}

export function WhatsAppConsentControl({
  copy,
  initialMobile,
}: {
  copy: WhatsappSettingsCopy;
  initialMobile?: string | null;
}) {
  const [consent, setConsent] = useState<ConsentState | null>(null);
  const [phone, setPhone] = useState(initialMobile?.trim() ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/me/whatsapp-consent", { cache: "no-store" });
    const data = (await res.json().catch(() => ({}))) as ConsentState & { error?: string };
    if (res.ok) {
      setConsent(data);
      if (data.mobile_phone) {
        setPhone(data.mobile_phone);
      }
    } else {
      setError(copy.requestError);
    }
  }, [copy.requestError]);

  useEffect(() => {
    void load();
  }, [load]);

  async function requestOptIn() {
    setBusy(true);
    setError(null);
    setMessage(null);
    const res = await fetch("/api/me/whatsapp-consent/request-opt-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile_phone: phone.trim() || null }),
    });
    const data = (await res.json().catch(() => ({}))) as ConsentState & {
      send_status?: string;
      error?: { message?: string };
    };
    setBusy(false);
    if (!res.ok) {
      setError(data.error?.message ?? copy.requestError);
      return;
    }
    setConsent(data);
    if (data.send_status === "already_opted_in") {
      setMessage(copy.statusOptedIn);
    } else if (data.status === "pending") {
      setMessage(copy.requestSent);
    }
    void load();
  }

  async function optOut() {
    setBusy(true);
    setError(null);
    setMessage(null);
    const res = await fetch("/api/me/whatsapp-consent/opt-out", { method: "POST" });
    const data = (await res.json().catch(() => ({}))) as ConsentState;
    setBusy(false);
    if (!res.ok) {
      setError(copy.optOutError);
      return;
    }
    setConsent(data);
    setMessage(copy.optOutDone);
  }

  const status = consent?.status ?? "none";

  return (
    <div className="portal-settings-whatsapp">
      <p className="portal-settings-notify__intro">{copy.intro}</p>
      <dl className="portal-settings-fields">
        <div className="portal-settings-field">
          <dt>{copy.statusLabel}</dt>
          <dd className="portal-settings-value">{statusLabel(status, copy)}</dd>
        </div>
      </dl>
      <label className="portal-settings-mobile__label" htmlFor="whatsapp-consent-phone">
        {copy.phoneLabel}
      </label>
      <input
        id="whatsapp-consent-phone"
        className="portal-settings-mobile__input"
        type="tel"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder={copy.phonePlaceholder}
        disabled={busy || status === "opted_in" || status === "pending"}
      />
      <p className="portal-settings-mobile__hint">{copy.phoneHint}</p>
      {status === "pending" ? <p className="portal-settings-note">{copy.requestPending}</p> : null}
      <div className="portal-settings-actions portal-settings-actions--row">
        {status !== "opted_in" ? (
          <button
            type="button"
            className="btn btn--small"
            disabled={busy || !phone.trim() || status === "pending"}
            onClick={() => void requestOptIn()}
          >
            {status === "pending" ? copy.requestButtonPending : copy.requestButton}
          </button>
        ) : null}
        {status === "opted_in" ? (
          <button type="button" className="btn btn--small btn--ghost" disabled={busy} onClick={() => void optOut()}>
            {copy.optOutButton}
          </button>
        ) : null}
      </div>
      {message ? <p className="portal-settings-note portal-settings-note--success">{message}</p> : null}
      {error ? <p className="portal-settings-note portal-settings-note--error">{error}</p> : null}
      <p className="portal-settings-notify__privacy">{copy.privacy}</p>
    </div>
  );
}