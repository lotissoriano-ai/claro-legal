"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { postAccess } from "@/components/admin/accessClient";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

export function MembershipActions({
  locale,
  firmId,
  membershipId,
  status,
  role,
  revision,
}: {
  locale: string;
  firmId: string;
  membershipId: string;
  status: string;
  role: string;
  revision: number;
}) {
  const router = useRouter();
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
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
    setMessage(result.ok ? f.membership.updated : (result.message ?? f.membership.changeFailed));
    if (result.ok) {
      router.refresh();
    }
  }

  return (
    <div className="qv-actions">
      <input
        aria-label={f.common.reason}
        value={reason}
        placeholder={f.common.reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={500}
      />
      {status === "active" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("revoke")}>
          {f.membership.revoke}
        </button>
      ) : null}
      {status === "revoked" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("reinstate")}>
          {f.membership.reinstate}
        </button>
      ) : null}
      {status === "active" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("role")}>
          {f.membership.makeRole(nextRole)}
        </button>
      ) : null}
      {message ? <span className="timeline-meta">{message}</span> : null}
    </div>
  );
}

export function FirmStatusActions({
  locale,
  firmId,
  status,
  revision,
}: {
  locale: string;
  firmId: string;
  status: string;
  revision: number;
}) {
  const router = useRouter();
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function run(action: "suspend" | "reactivate") {
    setPending(true);
    setMessage(null);
    const result = await postAccess(`firms/${firmId}/${action}`, { reason, expected_revision: revision });
    setPending(false);
    setMessage(result.ok ? f.firmStatus.updated : (result.message ?? f.firmStatus.updateFailed));
    if (result.ok) {
      router.refresh();
    }
  }

  return (
    <div className="qv-actions">
      <input
        aria-label={f.common.reason}
        value={reason}
        placeholder={f.common.reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={500}
      />
      {status === "approved" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("suspend")}>
          {f.firmStatus.suspend}
        </button>
      ) : null}
      {status === "suspended" ? (
        <button type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("reactivate")}>
          {f.firmStatus.reactivate}
        </button>
      ) : null}
      {message ? <span className="timeline-meta">{message}</span> : null}
    </div>
  );
}