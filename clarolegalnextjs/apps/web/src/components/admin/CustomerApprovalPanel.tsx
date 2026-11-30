"use client";

import { useMemo, useState } from "react";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

type Approval = {
  approval_id: string;
  jurisdiction_code: string;
  matter_type_code: string;
  approved_at: string;
};

async function post(path: string, body: unknown) {
  const response = await fetch(`/api/admin/case/${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-claro-csrf": "1" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  return { ok: response.ok, payload };
}

/**
 * Customers can start only an approved published version for their jurisdiction
 * and matter type. Synthetic versions cannot be approved; the server enforces it too.
 */
export function CustomerApprovalPanel({
  locale,
  versionId,
  synthetic,
  published,
  approvals,
}: {
  locale: string;
  versionId: string;
  synthetic: boolean;
  published: boolean;
  approvals: Approval[];
}) {
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
  const [jurisdiction, setJurisdiction] = useState("NY");
  const [matterType, setMatterType] = useState("uncontested_divorce");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function approve() {
    setPending(true);
    setMessage(null);
    const result = await post(`questionnaire-versions/${versionId}/customer-approvals`, {
      jurisdiction_code: jurisdiction.trim(),
      matter_type_code: matterType.trim(),
      reason: reason.trim(),
    });
    setPending(false);
    if (!result.ok) {
      setMessage(result.payload?.error?.message ?? f.customerApproval.approveFailed);
      return;
    }
    window.location.reload();
  }

  async function withdraw(approvalId: string) {
    setPending(true);
    setMessage(null);
    const result = await post(`customer-approvals/${approvalId}/withdraw`, { reason: reason.trim() });
    setPending(false);
    if (!result.ok) {
      setMessage(result.payload?.error?.message ?? f.customerApproval.withdrawFailed);
      return;
    }
    window.location.reload();
  }

  return (
    <section className="panel" style={{ marginBottom: "1rem" }}>
      <div className="panel-header">
        <h2>{f.customerApproval.title}</h2>
      </div>
      <div className="panel-body qv-form">
        {synthetic ? (
          <p className="timeline-meta">{f.customerApproval.syntheticNote}</p>
        ) : !published ? (
          <p className="timeline-meta">{f.customerApproval.unpublishedNote}</p>
        ) : (
          <>
            <p className="timeline-meta">{f.customerApproval.intro}</p>
            {approvals.length === 0 ? (
              <p>{f.customerApproval.noneApproved}</p>
            ) : (
              <ul>
                {approvals.map((item) => (
                  <li key={item.approval_id} className="qv-option-row">
                    <span>
                      {item.jurisdiction_code} · {item.matter_type_code}
                    </span>
                    <button className="btn" type="button" disabled={pending} onClick={() => withdraw(item.approval_id)}>
                      {f.customerApproval.withdraw}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <label>
              {f.customerApproval.jurisdiction}
              <input value={jurisdiction} onChange={(event) => setJurisdiction(event.target.value)} />
            </label>
            <label>
              {f.customerApproval.matterType}
              <input value={matterType} onChange={(event) => setMatterType(event.target.value)} />
            </label>
            <label>
              {f.customerApproval.reasonAudit}
              <input value={reason} onChange={(event) => setReason(event.target.value)} />
            </label>
            <div className="qv-actions">
              <button
                className="btn btn--primary"
                type="button"
                disabled={pending || reason.trim().length < 5}
                onClick={approve}
              >
                {pending ? f.customerApproval.approving : f.customerApproval.approve}
              </button>
            </div>
          </>
        )}
        {message ? <p className="qv-warning">{message}</p> : null}
      </div>
    </section>
  );
}