"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Modal } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";
import type { AdminWebhookDeliveryDetail } from "@/lib/adminTypes";
import {
  adminCopyForRoute,
  adminRouteLanguage,
  adminWebhookTopicLabel,
  formatPortalUtcDate,
} from "@/modules/m4-locale";

type WooPayload = {
  status?: string;
  currency?: string;
  total?: string;
  payment_method_title?: string;
  line_items?: {
    id?: number;
    name?: string;
    quantity?: number;
    total?: string;
    product_id?: number;
    sku?: string;
  }[];
};

function metaValue(order: WooPayload, key: string): string | null {
  const payload = order as WooPayload & { meta_data?: { key?: string; value?: unknown }[] };
  for (const entry of payload.meta_data ?? []) {
    if ((entry.key ?? "").trim() === key) {
      const raw = entry.value;
      if (raw == null) return null;
      return String(raw).trim() || null;
    }
  }
  return null;
}

function DetailRow({
  label,
  children,
  highlight,
  span,
}: {
  label: string;
  children: ReactNode;
  highlight?: boolean;
  span?: boolean;
}) {
  return (
    <div className={["webhook-detail-field", highlight ? "webhook-detail-field--highlight" : undefined, span ? "webhook-detail-field--span" : undefined]
      .filter(Boolean)
      .join(" ")}
    >
      <dt className="webhook-detail-field__label">{label}</dt>
      <dd className="webhook-detail-field__value">{children}</dd>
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
  const [payloadOpen, setPayloadOpen] = useState(false);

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

  const order = useMemo(() => {
    if (!detail?.payload || typeof detail.payload !== "object" || Array.isArray(detail.payload)) {
      return null;
    }
    return detail.payload as WooPayload;
  }, [detail?.payload]);

  const lineItems = order?.line_items ?? [];
  const firmGrantee = order ? metaValue(order, "firm_grantee_email") : null;
  const claroUserType = order ? metaValue(order, "claro_user_type") : null;

  const buyer = detail?.buyer;
  const email = (buyer?.email ?? detail?.billing_email ?? "").trim() || null;
  const modalTitle = loading ? w.detailTitle : (email ?? w.noBuyerEmail);

  const userTypeLabel =
    buyer?.user_type === "individual"
      ? w.userTypeIndividual
      : buyer?.user_type === "law_firm"
        ? w.userTypeLawFirm
        : (buyer?.user_type ?? claroUserType ?? "—");

  const grants = detail?.grants ?? [];
  const provisioning = detail?.provisioning ?? null;

  const orderTotal =
    order?.total != null
      ? [order.currency, order.total].filter(Boolean).join(" ")
      : null;

  return (
    <Modal title={modalTitle} wide titleClassName="modal-title--lead" onClose={onClose}>
      {loading ? <WebhookDetailLoader message={w.detailLoading} /> : null}
      {!loading && error ? <p className="timeline-meta">{error}</p> : null}
      {!loading && detail ? (
        <div className="webhook-detail">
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

          <div className="webhook-detail-grid">
            <section className="webhook-detail-panel">
              <h3 className="webhook-detail-panel__title">{w.buyerPanel}</h3>
              <dl className="webhook-detail-fields">
                <DetailRow label={w.colBuyer} highlight span>
                  {email ? (
                    <>
                      <span>{email}</span>
                      {" · "}
                      <Link
                        className="admin-link"
                        href={`/${locale}/admin/entitlements?q=${encodeURIComponent(email)}`}
                      >
                        {w.linkEntitlements}
                      </Link>
                    </>
                  ) : (
                    "—"
                  )}
                </DetailRow>
                <DetailRow label={w.colUserType}>{userTypeLabel}</DetailRow>
                {firmGrantee ? (
                  <DetailRow label={w.colGrantee} highlight>
                    {firmGrantee}
                  </DetailRow>
                ) : null}
                <DetailRow label={w.colPropelAuth} span>
                  <span className="webhook-detail-mono">{buyer?.propelauth_user_id ?? "—"}</span>
                </DetailRow>
              </dl>
            </section>

            <section className="webhook-detail-panel">
              <h3 className="webhook-detail-panel__title">{w.orderPanel}</h3>
              <dl className="webhook-detail-fields">
                <DetailRow label={w.colOrderStatus}>{order?.status ?? "—"}</DetailRow>
                <DetailRow label={w.colOrderTotal}>{orderTotal ?? "—"}</DetailRow>
                <DetailRow label={w.colPayment}>{order?.payment_method_title ?? "—"}</DetailRow>
              </dl>
            </section>

            <section className="webhook-detail-panel">
              <h3 className="webhook-detail-panel__title">{w.deliveryPanel}</h3>
              <dl className="webhook-detail-fields">
                <DetailRow label={w.metaDelivery} span>
                  <span className="webhook-detail-mono">{detail.delivery_id}</span>
                </DetailRow>
                <DetailRow label={w.colReceived}>
                  {detail.received_at ? formatPortalUtcDate(detail.received_at, lang) : "—"}
                </DetailRow>
                <DetailRow label={w.colProcessedAt}>
                  {detail.processed_at ? formatPortalUtcDate(detail.processed_at, lang) : "—"}
                </DetailRow>
                <DetailRow label={w.colAttempts}>{detail.processing_attempts}</DetailRow>
                <DetailRow label={w.colEvent}>{detail.event ?? "—"}</DetailRow>
                <DetailRow label={w.metaCorrelation} span>
                  <span className="webhook-detail-mono">{detail.correlation_request_id ?? "—"}</span>
                </DetailRow>
                {detail.source_url ? (
                  <DetailRow label={w.colSource} span>
                    <span className="webhook-detail-mono">{detail.source_url}</span>
                  </DetailRow>
                ) : null}
              </dl>
            </section>

            <section className="webhook-detail-panel">
              <h3 className="webhook-detail-panel__title">{w.processingPanel}</h3>
              <dl className="webhook-detail-fields">
                <DetailRow label={w.colStatus}>
                  <StatusPill value={detail.processing_status} locale={locale} />
                </DetailRow>
                {provisioning ? (
                  <>
                    <DetailRow label={w.colOnboarding}>{provisioning.onboarding_status}</DetailRow>
                    <DetailRow label={w.colIdentity}>{provisioning.identity_status}</DetailRow>
                    <DetailRow label={w.colNotification}>{provisioning.notification_status}</DetailRow>
                  </>
                ) : (
                  <DetailRow label={w.colOnboarding} span>
                    —
                  </DetailRow>
                )}
              </dl>
            </section>
          </div>

          <section className="webhook-detail-panel webhook-detail-panel--full">
            <h3 className="webhook-detail-panel__title">{w.lineItemsPanel}</h3>
            {lineItems.length === 0 ? (
              <p className="timeline-meta webhook-detail-empty">{w.noLineItems}</p>
            ) : (
              <div className="audit-scroll">
                <table className="admin-table admin-table--compact">
                  <thead>
                    <tr>
                      <th scope="col">{w.colLineId}</th>
                      <th scope="col">{w.colProduct}</th>
                      <th scope="col">{w.colQty}</th>
                      <th scope="col">{w.colLineTotal}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((line) => (
                      <tr key={line.id ?? `${line.product_id}-${line.name}`}>
                        <td className="webhook-detail-mono">{line.id ?? "—"}</td>
                        <td>
                          {line.name ?? "—"}
                          {line.sku ? (
                            <span className="timeline-meta">
                              {" "}
                              ({line.sku})
                            </span>
                          ) : null}
                        </td>
                        <td>{line.quantity ?? "—"}</td>
                        <td>{line.total ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="webhook-detail-panel webhook-detail-panel--full">
            <h3 className="webhook-detail-panel__title">{w.grantsPanel}</h3>
            {grants.length === 0 ? (
              <p className="timeline-meta webhook-detail-empty">{w.noGrants}</p>
            ) : (
              <div className="audit-scroll">
                <table className="admin-table admin-table--compact">
                  <thead>
                    <tr>
                      <th scope="col">{w.colLineId}</th>
                      <th scope="col">{w.colGrantee}</th>
                      <th scope="col">{w.colEntitlement}</th>
                      <th scope="col">{w.colMatter}</th>
                      <th scope="col">{w.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grants.map((grant) => (
                      <tr key={grant.allocation_id}>
                        <td className="webhook-detail-mono">{grant.woo_line_id ?? "—"}</td>
                        <td>{grant.grantee_email ?? "—"}</td>
                        <td className="webhook-detail-mono">
                          <span title={grant.entitlement_id}>
                            {grant.entitlement_status}
                          </span>
                        </td>
                        <td className="webhook-detail-mono">{grant.matter_id ?? "—"}</td>
                        <td>
                          <StatusPill value={grant.allocation_status} locale={locale} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {detail.last_error_code || detail.last_error_message ? (
            <section className="webhook-detail-panel webhook-detail-panel--full webhook-detail-panel--error">
              <h3 className="webhook-detail-panel__title">{w.errorPanel}</h3>
              <p className="timeline-meta" style={{ margin: 0 }}>
                <strong>{detail.last_error_code}</strong>
                {detail.last_error_message ? ` — ${detail.last_error_message}` : null}
              </p>
            </section>
          ) : null}

          <h3 className="webhook-detail-section-title">{w.payloadPanel}</h3>
          <button
            className="btn btn--small btn--ghost"
            type="button"
            onClick={() => setPayloadOpen((value) => !value)}
          >
            {payloadOpen ? w.hidePayload : w.showPayload}
          </button>
          {payloadOpen ? (
            detail.payload_available && detail.payload != null ? (
              <pre className="webhook-detail-payload">{JSON.stringify(detail.payload, null, 2)}</pre>
            ) : (
              <p className="timeline-meta">{w.payloadMissing}</p>
            )
          ) : null}
        </div>
      ) : null}
    </Modal>
  );
}