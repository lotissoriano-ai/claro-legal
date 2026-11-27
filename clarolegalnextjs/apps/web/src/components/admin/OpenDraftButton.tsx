"use client";

import { useMemo, useState } from "react";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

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
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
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
        setMessage(body?.error?.message ?? f.openDraft.openFailed);
        setPending(false);
        return;
      }
      window.location.assign(`/${locale}/admin/questionnaires/drafts/${body.id}`);
    } catch {
      setMessage(f.openDraft.openFailed);
      setPending(false);
    }
  }

  return (
    <div className="qv-actions">
      <button className="btn btn--primary" type="button" onClick={openDraft} disabled={pending}>
        {pending ? f.openDraft.opening : copyOnly ? f.openDraft.openCopy : f.openDraft.createDraft}
      </button>
      {message ? <p className="qv-warning">{message}</p> : null}
      {compact ? null : (
        <p className="timeline-meta">{copyOnly ? f.openDraft.hintCopyOnly : f.openDraft.hintCreate}</p>
      )}
    </div>
  );
}