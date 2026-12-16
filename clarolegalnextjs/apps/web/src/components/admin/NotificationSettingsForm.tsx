"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { putAccess } from "@/components/admin/accessClient";
import type { AdminNotificationSettings } from "@/lib/admin";

type Labels = {
  idleDaysLabel: string;
  idleDaysHint: string;
  save: string;
  saving: string;
  saved: string;
  error: string;
};

export function NotificationSettingsForm({
  initial,
  labels,
}: {
  initial: AdminNotificationSettings;
  labels: Labels;
}) {
  const router = useRouter();
  const [days, setDays] = useState(String(initial.questionnaire_reminder_idle_days));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    const parsed = Number.parseInt(days, 10);
    const result = await putAccess("notifications/settings", {
      questionnaire_reminder_idle_days: parsed,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message ?? labels.error);
      return;
    }
    setMessage(labels.saved);
    router.refresh();
  }

  return (
    <form className="signin-form notification-settings-form" onSubmit={(e) => void onSubmit(e)}>
      <label className="signin-field" htmlFor="reminder-idle-days">
        {labels.idleDaysLabel}
        <input
          id="reminder-idle-days"
          className="signin-input"
          type="number"
          min={initial.idle_days_min}
          max={initial.idle_days_max}
          step={1}
          value={days}
          onChange={(event) => setDays(event.target.value)}
          required
        />
      </label>
      <p className="timeline-meta">{labels.idleDaysHint}</p>
      {error ? <p className="signin-message signin-message--error">{error}</p> : null}
      {message ? <p className="signin-message">{message}</p> : null}
      <button className="btn btn--primary btn--small notification-settings-form__submit" type="submit" disabled={busy}>
        {busy ? labels.saving : labels.save}
      </button>
    </form>
  );
}