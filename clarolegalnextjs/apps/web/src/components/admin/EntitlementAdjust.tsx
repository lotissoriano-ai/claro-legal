"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postAccess } from "@/components/admin/accessClient";
import { Modal } from "@/components/admin/Modal";
import { adminCopyForRoute } from "@/modules/m4-locale";

export function EntitlementAdjust({
  entitlementId,
  revision,
  locale,
}: {
  entitlementId: string;
  revision: number;
  locale: string;
}) {
  const c = adminCopyForRoute(locale);
  const { actions, entitlementAdjust: adj, filters: f } = c;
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
      setMessage(result.message ?? adj.saveFailed);
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button className="btn btn--secondary btn--small admin-table__action-btn" type="button" onClick={() => setOpen(true)}>
        {actions.adjust}
      </button>
      {open ? (
        <Modal title={adj.title} onClose={() => setOpen(false)}>
          <div className="qv-form">
            <p className="timeline-meta">{adj.intro}</p>
            <label>
              {adj.reason}
              <input autoFocus value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
            </label>
            <label>
              {adj.status}
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">{adj.keepStatus}</option>
                <option value="active">{f.active}</option>
                <option value="revoked">{f.revoked}</option>
              </select>
            </label>
            <label>
              {adj.expiry}
              <input type="date" value={expiry} onChange={(event) => setExpiry(event.target.value)} />
            </label>
            <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5 || (!status && !expiry)} onClick={save}>
              {pending ? adj.saving : adj.save}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}