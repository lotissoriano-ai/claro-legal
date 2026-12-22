"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OnOffToggle } from "@/components/admin/OnOffToggle";
import { useAuthToast } from "@/components/auth/AuthToastProvider";
import { putAccess } from "@/components/admin/accessClient";
import type { AdminNotificationSettings } from "@/lib/admin";

type Labels = {
  emailLabel: string;
  emailHint: string;
  whatsappLabel: string;
  whatsappHint: string;
  idleDaysLabel: string;
  idleDaysHint: string;
  toggleOn: string;
  toggleOff: string;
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
  const { showAuthToast } = useAuthToast();
  const [days, setDays] = useState(String(initial.questionnaire_reminder_idle_days));
  const [emailEnabled, setEmailEnabled] = useState(initial.questionnaire_reminder_email_enabled !== false);
  const [whatsappEnabled, setWhatsappEnabled] = useState(
    initial.questionnaire_reminder_whatsapp_enabled !== false,
  );
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const parsed = Number.parseInt(days, 10);
    const result = await putAccess("notifications/settings", {
      questionnaire_reminder_idle_days: parsed,
      questionnaire_reminder_email_enabled: emailEnabled,
      questionnaire_reminder_whatsapp_enabled: whatsappEnabled,
    });
    setBusy(false);
    if (!result.ok) {
      showAuthToast(result.message ?? labels.error, "error");
      return;
    }
    showAuthToast(labels.saved, "success");
    router.refresh();
  }

  return (
    <form className="signin-form notification-settings-form" onSubmit={(e) => void onSubmit(e)}>
      <div className="notification-settings-form__row">
        <div className="notification-settings-form__row-text">
          <p className="notification-settings-form__row-label">{labels.emailLabel}</p>
          <p className="timeline-meta">{labels.emailHint}</p>
        </div>
        <OnOffToggle
          value={emailEnabled}
          onChange={setEmailEnabled}
          groupLabel={labels.emailLabel}
          onLabel={labels.toggleOn}
          offLabel={labels.toggleOff}
        />
      </div>

      <div className="notification-settings-form__row">
        <div className="notification-settings-form__row-text">
          <p className="notification-settings-form__row-label">{labels.whatsappLabel}</p>
          <p className="timeline-meta">{labels.whatsappHint}</p>
        </div>
        <OnOffToggle
          value={whatsappEnabled}
          onChange={setWhatsappEnabled}
          groupLabel={labels.whatsappLabel}
          onLabel={labels.toggleOn}
          offLabel={labels.toggleOff}
        />
      </div>

      <div className="notification-settings-form__field">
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
      </div>

      <button className="btn btn--primary btn--small notification-settings-form__submit" type="submit" disabled={busy}>
        {busy ? labels.saving : labels.save}
      </button>
    </form>
  );
}