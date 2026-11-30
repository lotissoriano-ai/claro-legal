"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { postAccess } from "@/components/admin/accessClient";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

export function AccountActions({
  locale,
  userId,
  status,
  revision,
  canManage,
  canDelete,
  onUpdated,
  onDeleted,
}: {
  locale: string;
  userId: string;
  status: string;
  revision: number;
  canManage: boolean;
  canDelete: boolean;
  onUpdated?: (next: { status: string; revision: number }) => void;
  onDeleted?: () => void;
}) {
  const router = useRouter();
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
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
    if (action === "delete" && !window.confirm(f.account.confirmDelete)) {
      setPending(false);
      return;
    }
    const body = action === "password-reset" ? { reason } : { reason, expected_revision: revision };
    const result = await postAccess(`users/${userId}/${action}`, body);
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? f.common.saveFailed);
      return;
    }
    if (action === "password-reset") {
      setResetUrl(result.payload.url ?? null);
      const sent = result.payload.email_sent === true;
      setMessage(sent ? f.account.resetEmailSent : f.account.resetLinkRecorded);
      return;
    }
    if (action === "delete") {
      setMessage(f.account.deleted);
      onDeleted?.();
      router.refresh();
      return;
    }
    const logout = result.payload.provider_logout;
    if (typeof result.payload.status === "string" && typeof result.payload.revision === "number") {
      onUpdated?.({ status: result.payload.status, revision: result.payload.revision });
    }
    if (action === "suspend" && logout && logout.ok === false) {
      setMessage(f.account.suspendLogoutFailed);
    } else if (action === "suspend") {
      setMessage(f.account.suspended);
    } else {
      setMessage(f.account.reactivated);
    }
    router.refresh();
  }

  return (
    <div className="qv-form">
      <label>
        {f.common.reason}
        <input className="qn-input" value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={500} />
      </label>
      <div className="qv-actions">
        {status === "active" ? (
          <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("suspend")}>
            {f.account.suspend}
          </button>
        ) : null}
        {status === "suspended" ? (
          <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("reactivate")}>
            {f.account.reactivate}
          </button>
        ) : null}
        <button className="btn" type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("password-reset")}>
          {f.account.passwordReset}
        </button>
        {canDelete ? (
          <button className="btn" type="button" disabled={pending || reason.trim().length < 5} onClick={() => run("delete")}>
            {f.account.deleteAccount}
          </button>
        ) : null}
      </div>
      {resetUrl ? (
        <a className="btn" href={resetUrl} target="_blank" rel="noreferrer">
          {f.account.openResetPage}
        </a>
      ) : null}
      {message ? <p className="timeline-meta">{message}</p> : null}
    </div>
  );
}