"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postAccess } from "@/components/admin/accessClient";

export function MembershipActions({
  firmId,
  membershipId,
  status,
  role,
  revision,
}: {
  firmId: string;
  membershipId: string;
  status: string;
  role: string;
  revision: number;
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const nextRole = role === "owner" ? "member" : "owner";

  async function run(action: "revoke" | "reinstate" | "role") {
    setPending(true);
    setMessage(null);
    const body =
      action === "role"
        ? { reason, expected_revision: revision, role: nextRole }
        : { reason, expected_revision: revision };
    const result = await postAccess(`firms/${firmId}/members/${membershipId}/${action}`, body);
    setPending(false);
    setMessage(result.ok ? "Membership updated." : (result.message ?? "The membership could not be changed."));
    if (result.ok) {
      router.refresh();
    }
  }

  return (
    <div className="qv-actions">
      <input
        aria-label="Reason"
        value={reason}
        placeholder="Reason"
        onChange={(event) => setReason(event.target.value)}
        maxLength={500}
      />
      {status === "active" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("revoke")}>
          Revoke
        </button>
      ) : null}
      {status === "revoked" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("reinstate")}>
          Reinstate
        </button>
      ) : null}
      {status === "active" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("role")}>
          Make {nextRole}
        </button>
      ) : null}
      {message ? <span className="timeline-meta">{message}</span> : null}
    </div>
  );
}

export function FirmStatusActions({
  firmId,
  status,
  revision,
}: {
  firmId: string;
  status: string;
  revision: number;
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function run(action: "suspend" | "reactivate") {
    setPending(true);
    setMessage(null);
    const result = await postAccess(`firms/${firmId}/${action}`, { reason, expected_revision: revision });
    setPending(false);
    setMessage(result.ok ? "Firm status updated. Member accounts were not changed." : (result.message ?? "The firm could not be updated."));
    if (result.ok) {
      router.refresh();
    }
  }

  return (
    <div className="qv-actions">
      <input aria-label="Reason" value={reason} placeholder="Reason" onChange={(event) => setReason(event.target.value)} maxLength={500} />
      {status === "approved" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("suspend")}>
          Suspend firm
        </button>
      ) : null}
      {status === "suspended" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("reactivate")}>
          Reactivate firm
        </button>
      ) : null}
      {message ? <span className="timeline-meta">{message}</span> : null}
    </div>
  );
}
