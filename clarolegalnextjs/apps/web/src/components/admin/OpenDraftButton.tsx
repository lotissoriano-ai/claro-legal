"use client";

import { useState } from "react";

export function OpenDraftButton({
  code,
  locale,
  compact = false,
  copyOnly = false,
  toolbar = false,
  buttonLabel,
}: {
  code: string;
  locale: string;
  compact?: boolean;
  copyOnly?: boolean;
  toolbar?: boolean;
  buttonLabel?: string;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function openDraft() {
    setPending(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/case/questionnaires/${code}/drafts`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-claro-csrf": "1" },
        body: "{}",
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.id) {
        setMessage(body?.error?.message ?? "The draft could not be opened.");
        setPending(false);
        return;
      }
      window.location.assign(`/${locale}/admin/questionnaires/drafts/${body.id}`);
    } catch {
      setMessage("The draft could not be opened.");
      setPending(false);
    }
  }

  const label = pending ? "Opening draft" : copyOnly ? "Edit wording" : "Edit questions";

  if (compact) {
    return (
      <>
        <button className="icon-btn icon-btn--primary" type="button" onClick={openDraft} disabled={pending} aria-label={label} title={label}>
          <svg viewBox="0 0 24 24" aria-hidden width="18" height="18">
            <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
            <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" d="M13.5 6.5l3 3" />
          </svg>
        </button>
        {message ? <p className="qv-warning">{message}</p> : null}
      </>
    );
  }

  if (toolbar) {
    return (
      <button className="btn btn--primary" type="button" onClick={openDraft} disabled={pending}>
        {pending ? "Opening…" : buttonLabel ?? "Edit"}
      </button>
    );
  }

  return (
    <div className="qv-actions">
      <button className="btn btn--primary" type="button" onClick={openDraft} disabled={pending}>
        {pending ? "Opening draft…" : label}
      </button>
      {message ? <p className="qv-warning">{message}</p> : null}
      <p className="timeline-meta">
        {copyOnly
          ? "Opens the working draft so you can change English and Spanish labels and help, then publish when ready."
          : "Opens a draft copy. The published version stays as it is until you publish the draft."}
      </p>
    </div>
  );
}
