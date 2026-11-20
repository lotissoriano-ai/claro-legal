"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postAccess } from "@/components/admin/accessClient";

export function AccountActions({
  userId,
  status,
  revision,
  canManage,
  canDelete,
  onUpdated,
  onDeleted,
}: {
  userId: string;
  status: string;
  revision: number;
  canManage: boolean;
  canDelete: boolean;
  onUpdated?: (next: { status: string; revision: number }) => void;
  onDeleted?: () => void;
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!canManage && !canDelete) {
    return null;
  }

  async function run(action: "suspend" | "reactivate" | "password-reset" | "delete") {
    setPending(true);
    setMessage(null);
    setResetUrl(null);
    if (
      action === "delete" &&
      !window.confirm("Delete this account in Claro Legal and PropelAuth? This cannot be undone.")
    ) {
      return;
    }
    const body = action === "password-reset" ? { reason } : { reason, expected_revision: revision };
    const result = await postAccess(`users/${userId}/${action}`, body);
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? "The change could not be saved.");
      return;
    }
    if (action === "password-reset") {
      setResetUrl(result.payload.url ?? null);
      const sent = result.payload.email_sent === true;
      setMessage(
        sent
          ? "PropelAuth was asked to email a password reset link to this user."
          : "Reset page link recorded. PropelAuth did not accept an email send (check the account email).",
      );
      return;
    }
    if (action === "delete") {
      setMessage("The account was deleted from Claro Legal and PropelAuth.");
      onDeleted?.();
      router.refresh();
      return;
    }
    const logout = result.payload.provider_logout;
    if (typeof result.payload.status === "string" && typeof result.payload.revision === "number") {
      onUpdated?.({ status: result.payload.status, revision: result.payload.revision });
    }
    if (action === "suspend" && logout && logout.ok === false) {
      setMessage("The account is suspended. Signing out of PropelAuth failed. Application access is already blocked.");
    } else if (action === "suspend") {
      setMessage("The account is suspended and its sign-in sessions were revoked.");
    } else {
      setMessage("The account is active again. This did not send a password email.");
    }
    router.refresh();
  }

  return (
    <div className="qv-form">
      <label>
        Reason
        <input className="qn-input" value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={500} />
      </label>
      <div className="qv-actions">
        {status === "active" ? (
          <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("suspend")}>
            Suspend account
          </button>
        ) : null}
        {status === "suspended" ? (
          <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("reactivate")}>
            Reactivate account
          </button>
        ) : null}
        <button className="btn" type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("password-reset")}>
          Password reset instructions
        </button>
        {canDelete ? (
          <button
            className="btn"
            type="button"
            disabled={pending || reason.trim().length < 5}
            onClick={() => run("delete")}
          >
            Delete account
          </button>
        ) : null}
      </div>
      {resetUrl ? (
        <a className="btn" href={resetUrl} target="_blank" rel="noreferrer">
          Open password reset page
        </a>
      ) : null}
      {message ? <p className="timeline-meta">{message}</p> : null}
    </div>
  );
}
