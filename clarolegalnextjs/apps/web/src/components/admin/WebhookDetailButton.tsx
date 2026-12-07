"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Modal } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";
import type { AdminWebhookDeliveryDetail } from "@/lib/adminTypes";
import {
  adminCopyForRoute,
  adminRouteLanguage,
  adminWebhookTopicLabel,
  formatPortalUtcDate,
} from "@/modules/m4-locale";

function DetailRow({
  label,
  children,
  highlight,
}: {
  label: string;
  children: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className={highlight ? "webhook-detail-row--highlight" : undefined}>
      <dt style={{ fontWeight: 600, fontSize: "0.82rem", color: "var(--muted)" }}>{label}</dt>
      <dd
        className={highlight ? "webhook-detail-value--emphasis" : undefined}
        style={{ margin: "0.15rem 0 0" }}
      >
        {children}
      </dd>
    </div>
  );
}

function WebhookDetailLoader({ message }: { message: string }) {
  return (
    <div className="webhook-detail-loader" role="status" aria-live="polite">
      <span className="signin-spinner" aria-hidden />
      <span className="timeline-meta">{message}</span>
    </div>
  );
}

export function WebhookDetailButton({
  inboxId,
  locale,
  autoOpen,
  onClosed,
}: {
  inboxId: string;
  locale: string;
  autoOpen?: boolean;
  onClosed?: () => void;
}) {
  const [open, setOpen] = useState(Boolean(autoOpen));
  const w = adminCopyForRoute(locale).webhooks;

  const close = () => {
    setOpen(false);
    onClosed?.();
  };

  if (autoOpen) {
    return open ? <WebhookDetailModal inboxId={inboxId} locale={locale} onClose={close} /> : null;
  }

  return (
    <>
      <button className="btn btn--small" type="button" onClick={() => setOpen(true)}>
        {w.viewDetail}
      </button>
      {open ? <WebhookDetailModal inboxId={inboxId} locale={locale} onClose={close} /> : null}
    </>
  );
}

function WebhookDetailModal({
  inboxId,
  locale,
  onClose,
}: {
  inboxId: string;
  locale: string;
  onClose: () => void;
}) {
  const c = adminCopyForRoute(locale);
  const w = c.webhooks;
  const lang = adminRouteLanguage(locale);
  const [detail, setDetail] = useState<AdminWebhookDeliveryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetail(null);
    void fetch(`/api/admin/access/commerce/webhooks/${encodeURIComponent(inboxId)}`, {
      headers: { "x-claro-csrf": "1" },
      cache: "no-store",
    })
      .then(async (response) => {
        const body = (await response.json().catch(() => ({}))) as AdminWebhookDeliveryDetail & {
          error?: { message?: string };
        };
        if (cancelled) return;
        if (!response.ok) {
          setError(body.error?.message ?? c.common.platformLoadFailed);
          return;
        }
        setDetail(body);
      })
      .catch(() => {
        if (!cancelled) setError(c.common.platformLoadFailed);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [inboxId, c.common.platformLoadFailed]);

  const buyer = detail?.buyer;
  const email = (buyer?.email ?? detail?.billing_email ?? "").trim() || null;
  const modalTitle = loading ? w.detailTitle : (email ?? w.noBuyerEmail);

  const userTypeLabel =
    buyer?.user_type === "individual"
      ? w.userTypeIndividual
      : buyer?.user_type === "law_firm"
        ? w.userTypeLawFirm
        : (buyer?.user_type ?? "—");

  return (
    <Modal title={modalTitle} wide titleClassName="modal-title--lead" onClose={onClose}>
      {loading ? <WebhookDetailLoader message={w.detailLoading} /> : null}
      {!loading && error ? <p className="timeline-meta">{error}</p> : null}
      {!loading && detail ? (
        <>
          <div className="webhook-detail-summary">
            <StatusPill value={detail.processing_status} locale={locale} />
            {detail.woo_order_id != null ? (
              <span>
                <span className="webhook-detail-summary__label">{w.colOrderId}</span>{" "}
                <span className="webhook-detail-summary__value">{detail.woo_order_id}</span>
              </span>
            ) : null}
            {detail.topic ? (
              <span>
                <span className="webhook-detail-summary__label">{w.colTopic}</span>{" "}
                <span className="webhook-detail-summary__value">
                  {adminWebhookTopicLabel(detail.topic, lang)}
                </span>
              </span>
            ) : null}
          </div>
          <section className="modal-section" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
            <h3>{w.buyerPanel}</h3>
            <dl className="timeline-meta" style={{ margin: 0, display: "grid", gap: "0.65rem" }}>
              <DetailRow label={w.colBuyer} highlight>
                {email ? (
                  <>
                    <span>{email}</span>
                    {" · "}
                    <Link className="admin-link" href={`/${locale}/admin/entitlements?q=${encodeURIComponent(email)}`}>
                      {w.linkEntitlements}
                    </Link>
                  </>
                ) : (
                  "—"
                )}
              </DetailRow>
              <DetailRow label={w.colUserType} highlight>
                {userTypeLabel}
              </DetailRow>
              <DetailRow label={w.colPropelAuth}>
                <span style={{ fontFamily: "monospace", fontSize: "0.92em", wordBreak: "break-all" }}>
                  {buyer?.propelauth_user_id ?? "—"}
                </span>
              </DetailRow>
              <DetailRow label={w.colStatus} highlight>
                <StatusPill value={detail.processing_status} locale={locale} />
              </DetailRow>
            </dl>
          </section>
          <section className="modal-section">
            <h3>{w.deliveryPanel}</h3>
            <dl className="timeline-meta" style={{ margin: 0, display: "grid", gap: "0.65rem" }}>
              <DetailRow label={w.metaDelivery}>
                <span style={{ fontFamily: "monospace", fontSize: "0.92em", wordBreak: "break-all" }}>
                  {detail.delivery_id}
                </span>
              </DetailRow>
              <DetailRow label={w.colOrderId} highlight>
                {detail.woo_order_id ?? "—"}
              </DetailRow>
              <DetailRow label={w.colTopic} highlight>
                {detail.topic ? adminWebhookTopicLabel(detail.topic, lang) : "—"}
              </DetailRow>
              <DetailRow label={w.colReceived}>
                {detail.received_at ? formatPortalUtcDate(detail.received_at, lang) : "—"}
              </DetailRow>
              <DetailRow label={w.metaCorrelation}>
                <span style={{ fontFamily: "monospace", fontSize: "0.92em", wordBreak: "break-all" }}>
                  {detail.correlation_request_id ?? "—"}
                </span>
              </DetailRow>
            </dl>
          </section>
          {detail.last_error_code || detail.last_error_message ? (
            <section className="modal-section">
              <h3>{w.errorPanel}</h3>
              <p className="timeline-meta" style={{ margin: 0 }}>
                <strong>{detail.last_error_code}</strong>
                {detail.last_error_message ? ` — ${detail.last_error_message}` : null}
              </p>
            </section>
          ) : null}
        </>
      ) : null}
    </Modal>
  );
}