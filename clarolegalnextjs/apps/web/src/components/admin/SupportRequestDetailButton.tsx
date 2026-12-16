"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { IconButton } from "@/components/admin/IconButton";
import { Modal, ModalFetchLoader } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";
import { putAccess } from "@/components/admin/accessClient";
import type { AdminSupportRequestDetail } from "@/lib/adminTypes";
import { formatPortalUtcDate } from "@/modules/m4-locale";
import { supportAdminCopy, type SupportAdminCopy } from "@/modules/m4-locale/copy/supportPortal";
import { languageOf } from "@/lib/locale";

function DetailRow({
  label,
  children,
  span,
  highlight,
}: {
  label: string;
  children: ReactNode;
  span?: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={[
        "webhook-detail-field",
        span ? "webhook-detail-field--span" : undefined,
        highlight ? "webhook-detail-field--highlight" : undefined,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <dt className="webhook-detail-field__label">{label}</dt>
      <dd className="webhook-detail-field__value">{children}</dd>
    </div>
  );
}

export function SupportRequestDetailButton({
  requestId,
  locale,
  labels,
}: {
  requestId: string;
  locale: string;
  labels: SupportAdminCopy;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton label={labels.viewDetail} name="view" tone="primary" onClick={() => setOpen(true)} />
      {open ? (
        <SupportRequestDetailModal requestId={requestId} locale={locale} labels={labels} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}

function SupportRequestDetailModal({
  requestId,
  locale,
  labels,
  onClose,
}: {
  requestId: string;
  locale: string;
  labels: SupportAdminCopy;
  onClose: () => void;
}) {
  const router = useRouter();
  const lang = languageOf(locale);
  const [detail, setDetail] = useState<AdminSupportRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetail(null);
    void fetch(`/api/admin/access/support/requests/${encodeURIComponent(requestId)}`, {
      headers: { "x-claro-csrf": "1" },
      cache: "no-store",
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error((payload?.error?.message as string) || "Load failed");
        }
        return payload as AdminSupportRequestDetail;
      })
      .then((row) => {
        if (!cancelled) {
          setDetail(row);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Load failed");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [requestId]);

  async function setStatus(next: "open" | "closed") {
    if (!detail || saving) return;
    setSaving(true);
    setError(null);
    const result = await putAccess(`support/requests/${requestId}`, { status: next });
    setSaving(false);
    if (!result.ok) {
      setError(result.message ?? "Update failed");
      return;
    }
    const row = result.payload as AdminSupportRequestDetail;
    setDetail(row);
    router.refresh();
  }

  return (
    <Modal
      title={labels.detailTitle}
      titleClassName={detail ? "modal-title--lead" : undefined}
      onClose={onClose}
      wide
      extraWide
      loading={loading && !detail}
    >
      {loading && !detail ? <ModalFetchLoader message={labels.loadingDetail} /> : null}
      {error ? <p className="signin-message signin-message--error">{error}</p> : null}
      {detail ? (
        <div className="support-detail modal-body-content--loaded">
          <div className="webhook-detail-summary support-detail-summary">
            <div className="support-detail-summary__ref">
              <span className="webhook-detail-summary__label">{labels.colReference}</span>
              <span className="webhook-detail-mono webhook-detail-summary__value">{detail.reference_code}</span>
            </div>
            <StatusPill value={detail.status} locale={locale} />
          </div>

          <div className="webhook-detail-grid support-detail-grid">
            <section className="webhook-detail-panel">
              <h3 className="webhook-detail-panel__title">{labels.detailSectionRequest}</h3>
              <dl className="webhook-detail-fields">
                <DetailRow label={labels.colReceived}>
                  <time dateTime={detail.created_at}>{formatPortalUtcDate(detail.created_at, lang)}</time>
                </DetailRow>
                <DetailRow label={labels.updatedLabel}>
                  <time dateTime={detail.updated_at}>{formatPortalUtcDate(detail.updated_at, lang)}</time>
                </DetailRow>
                <DetailRow label={labels.colTopic}>
                  <span className="webhook-detail-value--emphasis">
                    {labels.topicLabels[detail.topic] ?? detail.topic}
                  </span>
                </DetailRow>
                <DetailRow label={labels.colSource}>
                  {labels.sourceLabels[detail.source_portal] ?? detail.source_portal}
                </DetailRow>
                <DetailRow label={labels.colCallback} highlight={detail.wants_callback}>
                  {detail.wants_callback ? (
                    <span className="webhook-detail-value--emphasis">{labels.callbackYes}</span>
                  ) : (
                    <span className="timeline-meta">{labels.callbackNo}</span>
                  )}
                  {detail.callback_note ? (
                    <span className="support-detail-callback-note">{detail.callback_note}</span>
                  ) : null}
                </DetailRow>
                {detail.order_reference ? (
                  <DetailRow label={labels.orderLabel} span>
                    {detail.order_reference}
                  </DetailRow>
                ) : null}
                {detail.matter_id ? (
                  <DetailRow label={labels.matterLabel} span>
                    <Link className="admin-link" href={`/${locale}/admin/matters/${detail.matter_id}`}>
                      {detail.matter_id}
                    </Link>
                  </DetailRow>
                ) : null}
              </dl>
            </section>

            <section className="webhook-detail-panel">
              <h3 className="webhook-detail-panel__title">{labels.detailSectionContact}</h3>
              <dl className="webhook-detail-fields">
                <DetailRow label={labels.contactNameLabel} span>
                  <span className="webhook-detail-value--emphasis">{detail.contact_name}</span>
                </DetailRow>
                <DetailRow label={labels.emailLabel} span>
                  <a className="admin-link" href={`mailto:${detail.contact_email}`}>
                    {detail.contact_email}
                  </a>
                </DetailRow>
                {detail.contact_phone ? (
                  <DetailRow label={labels.phoneLabel} span>
                    <a className="admin-link" href={`tel:${detail.contact_phone}`}>
                      {detail.contact_phone}
                    </a>
                  </DetailRow>
                ) : (
                  <DetailRow label={labels.phoneLabel} span>
                    <span className="timeline-meta">{labels.callbackNo}</span>
                  </DetailRow>
                )}
              </dl>
            </section>

            <section className="webhook-detail-panel webhook-detail-panel--full">
              <h3 className="webhook-detail-panel__title">{labels.fullMessage}</h3>
              <div className="support-detail-message">{detail.message}</div>
            </section>
          </div>

          <footer className="support-detail-footer">
            <p className="support-detail-footer__hint">{labels.completeHint}</p>
            <div className="modal-actions">
              {detail.status === "open" ? (
                <button className="btn btn--primary" type="button" disabled={saving} onClick={() => void setStatus("closed")}>
                  {saving ? labels.saving : labels.markClosed}
                </button>
              ) : (
                <button className="btn" type="button" disabled={saving} onClick={() => void setStatus("open")}>
                  {saving ? labels.saving : labels.reopen}
                </button>
              )}
            </div>
          </footer>
        </div>
      ) : null}
    </Modal>
  );
}