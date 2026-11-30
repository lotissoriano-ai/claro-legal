"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Modal } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

async function postCase(path: string, body: unknown) {
  const response = await fetch(`/api/admin/case/${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-claro-csrf": "1" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  return { ok: response.ok, message: payload?.error?.message as string | undefined };
}

export function ActivateQuestionnaire({
  matterId,
  clientName,
  versionId,
  versionNumber,
  synthetic,
  binding,
  locale,
}: {
  matterId: string;
  clientName: string;
  versionId: string;
  versionNumber: number;
  synthetic: boolean;
  binding?: { version: number; synthetic: boolean } | null;
  locale: string;
}) {
  const router = useRouter();
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function activate() {
    setPending(true);
    setMessage(null);
    const text = reason.trim();
    const designated = await postCase(`matters/${matterId}/test-designation`, { reason: text });
    if (!designated.ok) {
      setPending(false);
      setMessage(designated.message ?? f.activateQ.designateFailed);
      return;
    }
    const bound = await postCase(`matters/${matterId}/test-binding`, { version_id: versionId, reason: text });
    setPending(false);
    if (!bound.ok) {
      setMessage(bound.message ?? f.activateQ.bindFailed);
      return;
    }
    setMessage(f.activateQ.success);
    router.refresh();
  }

  if (binding) {
    return (
      <div className="activate-summary">
        <StatusPill value="activated" locale={locale} />
        <span className="timeline-meta">
          {f.common.versionWord} {binding.version}
          {binding.synthetic ? f.common.sampleSuffix : ""}
        </span>
      </div>
    );
  }

  return (
    <>
      <button className="btn btn--primary" type="button" onClick={() => setOpen(true)}>
        {f.activateQ.button}
      </button>
      {open ? (
        <Modal title={f.activateQ.title(clientName)} onClose={() => setOpen(false)}>
          <div className="qv-form">
            <p className="timeline-meta">{f.activateQ.introPublished(versionNumber, synthetic)}</p>
            <label>
              {f.common.reason}
              <input autoFocus value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
            </label>
            <button
              className="btn btn--primary"
              type="button"
              disabled={pending || reason.trim().length < 5}
              onClick={() => void activate()}
            >
              {pending ? f.activateQ.activating : f.activateQ.activate}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}