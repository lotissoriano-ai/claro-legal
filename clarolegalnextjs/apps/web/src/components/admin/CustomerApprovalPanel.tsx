"use client";

import { useMemo, useState } from "react";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

type Approval = {
  approval_id: string;
  jurisdiction_code: string;
  matter_type_code: string;
  approved_at: string;
};

function formatApiErrors(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object" && "field" in item) {
      const field = String((item as { field?: string }).field ?? "field");
      const code = String((item as { code?: string }).code ?? "").replaceAll("_", " ").toLowerCase();
      return code ? `${field}: ${code}` : field;
    }
    return "This value is not valid.";
  });
}

async function post(path: string, body: unknown) {
  const response = await fetch(`/api/admin/case/${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-claro-csrf": "1" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  return { ok: response.ok, payload };
}

/** Case API expects NY (uppercase) and uncontested_divorce (lowercase snake_case). */
function normalizeApprovalFields(jurisdiction: string, matterType: string, reason: string) {
  return {
    jurisdiction_code: jurisdiction.trim().toUpperCase(),
    matter_type_code: matterType.trim().toLowerCase().replace(/\s+/g, "_"),
    reason: reason.trim(),
  };
}

/**
 * Assigns this questionnaire to cases of a jurisdiction and matter type; those
 * cases get its latest published version. Synthetic versions cannot be assigned;
 * the server enforces it too.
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
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const reasonOk = reason.trim().length >= 5;

  function showFailure(payload: { error?: { message?: string; field_errors?: unknown } }, fallback: string) {
    const errors = formatApiErrors(payload?.error?.field_errors);
    setFieldErrors(errors);
    const detail = errors.length ? errors.join(" ") : null;
    setMessage(detail ?? payload?.error?.message ?? fallback);
  }

  async function approve() {
    setPending(true);
    setMessage(null);
    setFieldErrors([]);
    const body = normalizeApprovalFields(jurisdiction, matterType, reason);
    const result = await post(`questionnaire-versions/${versionId}/customer-approvals`, body);
    setPending(false);
    if (!result.ok) {
      showFailure(result.payload, f.customerApproval.approveFailed);
      return;
    }
    window.location.reload();
  }

  async function withdraw(approvalId: string) {
    if (!reasonOk) {
      setMessage("Enter an audit reason of at least 5 characters before withdrawing.");
      return;
    }
    setPending(true);
    setMessage(null);
    setFieldErrors([]);
    const result = await post(`customer-approvals/${approvalId}/withdraw`, { reason: reason.trim() });
    setPending(false);
    if (!result.ok) {
      showFailure(result.payload, f.customerApproval.withdrawFailed);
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
                    <button className="btn" type="button" disabled={pending || !reasonOk} onClick={() => withdraw(item.approval_id)}>
                      {f.customerApproval.withdraw}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <label>
              {f.customerApproval.jurisdiction}
              <input value={jurisdiction} onChange={(event) => setJurisdiction(event.target.value)} placeholder="NY" />
            </label>
            <label>
              {f.customerApproval.matterType}
              <input
                value={matterType}
                onChange={(event) => setMatterType(event.target.value)}
                placeholder="uncontested_divorce"
              />
            </label>
            <label>
              {f.customerApproval.reasonAudit}
              <input value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} />
            </label>
            <p className="qa-note">
              Client cases are currently <strong>NY</strong> · <strong>uncontested_divorce</strong>. The audit reason needs at least 5 characters.
            </p>
            <div className="qv-actions">
              <button
                className="btn btn--primary"
                type="button"
                disabled={pending || !reasonOk}
                onClick={approve}
              >
                {pending ? f.customerApproval.approving : f.customerApproval.approve}
              </button>
            </div>
          </>
        )}
        {message ? <p className="qv-warning">{message}</p> : null}
        {fieldErrors.length > 1 ? (
          <ul className="qv-warning">
            {fieldErrors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}