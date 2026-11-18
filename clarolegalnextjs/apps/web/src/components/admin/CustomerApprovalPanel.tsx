"use client";

import { useState } from "react";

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
  versionId,
  synthetic,
  published,
  approvals,
}: {
  versionId: string;
  synthetic: boolean;
  published: boolean;
  approvals: Approval[];
}) {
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
      setMessage(result.payload?.error?.message ?? "The approval could not be saved.");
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
      setMessage(result.payload?.error?.message ?? "The approval could not be withdrawn.");
      return;
    }
    window.location.reload();
  }

  return (
    <section className="panel" style={{ marginBottom: "1rem" }}>
      <div className="panel-header">
        <h2>Customer approval</h2>
      </div>
      <div className="panel-body qv-form">
        {synthetic ? (
          <p className="timeline-meta">Synthetic test content cannot be approved for customers.</p>
        ) : !published ? (
          <p className="timeline-meta">Only a published version can be approved for customers.</p>
        ) : (
          <>
            <p className="timeline-meta">
              Customers see this version only for approved jurisdiction and matter type pairs. Existing cases keep the version they started with.
            </p>
            {approvals.length === 0 ? (
              <p>Not approved for any customer.</p>
            ) : (
              <ul>
                {approvals.map((item) => (
                  <li key={item.approval_id} className="qv-option-row">
                    <span>
                      {item.jurisdiction_code} · {item.matter_type_code}
                    </span>
                    <button className="btn" type="button" disabled={pending} onClick={() => withdraw(item.approval_id)}>
                      Withdraw
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <label>
              Jurisdiction
              <input value={jurisdiction} onChange={(event) => setJurisdiction(event.target.value)} />
            </label>
            <label>
              Matter type
              <input value={matterType} onChange={(event) => setMatterType(event.target.value)} />
            </label>
            <label>
              Reason (recorded in the audit trail)
              <input value={reason} onChange={(event) => setReason(event.target.value)} />
            </label>
            <div className="qv-actions">
              <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5} onClick={approve}>
                Approve for customers
              </button>
            </div>
          </>
        )}
        {message ? <p className="qv-warning">{message}</p> : null}
      </div>
    </section>
  );
}
