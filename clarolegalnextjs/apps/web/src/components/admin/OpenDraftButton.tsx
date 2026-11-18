"use client";

import { useState } from "react";

export function OpenDraftButton({
  code,
  locale,
  compact = false,
  copyOnly = false,
}: {
  code: string;
  locale: string;
  compact?: boolean;
  copyOnly?: boolean;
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

  return (
    <div className="qv-actions">
      <button className="btn btn--primary" type="button" onClick={openDraft} disabled={pending}>
        {pending ? "Opening draft…" : copyOnly ? "Open draft to edit copy" : "Create draft to edit"}
      </button>
      {message ? <p className="qv-warning">{message}</p> : null}
      {compact ? null : (
        <p className="timeline-meta">
          {copyOnly
            ? "Opens the working draft so you can change English and Spanish labels and help, then publish when ready."
            : "Opens a draft copy. The published version stays as it is until you publish the draft."}
        </p>
      )}
    </div>
  );
}
