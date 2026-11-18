"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postAccess } from "@/components/admin/accessClient";
import { Modal } from "@/components/admin/Modal";

export function EntitlementAdjust({ entitlementId, revision }: { entitlementId: string; revision: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState("");
  const [expiry, setExpiry] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function save() {
    setPending(true);
    setMessage(null);
    const result = await postAccess(`entitlements/${entitlementId}/adjustments`, {
      reason,
      expected_revision: revision,
      status: status || null,
      set_expiry: expiry !== "",
      expires_at: expiry ? `${expiry}T00:00:00Z` : null,
    });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? "The adjustment could not be saved.");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button className="btn" type="button" onClick={() => setOpen(true)}>
        Adjust
      </button>
      {open ? (
        <Modal title="Adjust access" onClose={() => setOpen(false)}>
          <div className="qv-form">
            <p className="timeline-meta">The original entitlement stays on record. This adds a new adjustment.</p>
            <label>
              Reason
              <input autoFocus value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
            </label>
            <label>
              Status
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">Keep the current status</option>
                <option value="active">Active</option>
                <option value="revoked">Revoked</option>
              </select>
            </label>
            <label>
              Expiry
              <input type="date" value={expiry} onChange={(event) => setExpiry(event.target.value)} />
            </label>
            <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5 || (!status && !expiry)} onClick={save}>
              {pending ? "Saving…" : "Save adjustment"}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}
