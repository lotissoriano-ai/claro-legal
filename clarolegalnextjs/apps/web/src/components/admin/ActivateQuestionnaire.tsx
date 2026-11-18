"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";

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
}: {
  matterId: string;
  clientName: string;
  versionId: string;
  versionNumber: number;
  synthetic: boolean;
  binding?: { version: number; synthetic: boolean } | null;
}) {
  const router = useRouter();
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
      setMessage(designated.message ?? "This case could not be marked for the sample questionnaire.");
      return;
    }
    const bound = await postCase(`matters/${matterId}/test-binding`, { version_id: versionId, reason: text });
    setPending(false);
    if (!bound.ok) {
      setMessage(bound.message ?? "The questionnaire could not be activated for this case.");
      return;
    }
    setMessage("Activated. The law firm can start the questionnaire for this client.");
    router.refresh();
  }

  if (binding) {
    return (
      <div className="activate-summary">
        <StatusPill value="activated" />
        <span className="timeline-meta">
          Version {binding.version}
          {binding.synthetic ? " · sample" : ""}
        </span>
      </div>
    );
  }

  return (
    <>
      <button className="btn btn--primary" type="button" onClick={() => setOpen(true)}>
        Activate
      </button>
      {open ? (
        <Modal title={`Activate ${clientName}`} onClose={() => setOpen(false)}>
          <div className="qv-form">
            <p className="timeline-meta">
              Version {versionNumber} is published
              {synthetic ? " as sample content, so it is switched on for this case only." : "."} The law firm can then fill the questionnaire for this client.
            </p>
            <label>
              Reason
              <input autoFocus value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
            </label>
            <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5} onClick={() => void activate()}>
              {pending ? "Activating…" : "Activate questionnaire"}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}
