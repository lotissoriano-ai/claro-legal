"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Modal, ModalFetchLoader } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";
import type { AdminWebhookDeliveryDetail } from "@/lib/adminTypes";
import {
  adminCopyForRoute,
  adminRouteLanguage,
  adminWebhookTopicLabel,
  formatPortalUtcDate,
} from "@/modules/m4-locale";

type WooLineMeta = { key?: string; value?: unknown };
type WooLineItem = {
  id?: number;
  name?: string;
  quantity?: number;
  total?: string;
  product_id?: number;
  sku?: string;
  meta_data?: WooLineMeta[];
};

type WooPayload = {
  status?: string;
  currency?: string;
  total?: string;
  payment_method?: string;
  payment_method_title?: string;
  line_items?: WooLineItem[];
};

function portalAccessLabel(raw: unknown): string | null {
  if (raw == null) return null;
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    const text = raw.trim();
    if (!text) return null;
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }
  if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>;
    const code = String(
      obj.portal_product_code ?? obj.code ?? obj.product_code ?? "",
    ).trim();
    return code || null;
  }
  return String(raw).trim() || null;
}

function linePortalAccess(line: WooLineItem): string | null {
  for (const entry of line.meta_data ?? []) {
    if ((entry.key ?? "").trim() === "_claro_portal_access") {
      return portalAccessLabel(entry.value);
    }
  }
  return null;
}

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

  const order = useMemo(() => {
    if (!detail?.payload || typeof detail.payload !== "object" || Array.isArray(detail.payload)) {
      return null;
    }
    return detail.payload as WooPayload;
  }, [detail?.payload]);

  const lineItems = order?.line_items ?? [];
  const summary = detail?.order_summary ?? null;
  const buyer = detail?.buyer;
  const claroUserType =
    summary?.user_type ?? buyer?.user_type ?? (order ? metaValue(order, "claro_user_type") : null);
  const email = (buyer?.email ?? detail?.billing_email ?? "").trim() || null;
  const modalTitle = loading ? w.detailTitle : (email ?? w.noBuyerEmail);

  const userTypeLabel =
    claroUserType === "individual"
      ? w.userTypeIndividual
      : claroUserType === "law_firm"
        ? w.userTypeLawFirm
        : (claroUserType ?? "—");

  const propelId =
    buyer?.propelauth_user_id ?? summary?.propelauth_user_id ?? null;
  const billingName = summary?.billing_name ?? null;
  const billingPhone = summary?.billing_phone ?? null;
  const billingCompany = summary?.billing_company ?? null;
  const billingAddress = summary?.billing_address ?? null;
  const clientName = summary?.claro_client_name ?? null;
  const clientEmail = summary?.claro_client_email ?? null;
  const clientPhone =
    summary?.claro_client_phone ?? summary?.client_mobile_resolved ?? null;
  const showClientPanel =
    Boolean(clientName || clientEmail || clientPhone) && claroUserType === "law_firm";
  const showFirmReg =
    claroUserType === "law_firm" &&
    Boolean(
      summary?.state_registration_number ||
        summary?.bar_registration_number ||
        summary?.barred_for_practice,
    );
  const couponLabel =
    summary?.coupon_codes && summary.coupon_codes.length > 0
      ? summary.coupon_codes.join(", ")
      : null;

  const grants = detail?.grants ?? [];
  const provisioning = detail?.provisioning ?? null;

  const orderTotal =
    order?.total != null
      ? [order.currency, order.total].filter(Boolean).join(" ")
      : null;

  return (
    <Modal
      title={modalTitle}
      extraWide
      loading={loading}
      titleClassName="modal-title--lead"
      onClose={onClose}
    >
      {loading ? <ModalFetchLoader message={w.detailLoading} /> : null}
      {!loading && error ? <p className="timeline-meta">{error}</p> : null}
      {!loading && detail ? (
        <div className="webhook-detail modal-body-content--loaded">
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
            {detail.received_at ? (
              <span>
                <span className="webhook-detail-summary__label">{w.colReceived}</span>{" "}
                <span className="webhook-detail-summary__value">
                  {formatPortalUtcDate(detail.received_at, lang)}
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
                <DetailRow label={w.colPropelAuth} span>
                  {propelId ? (
                    <span className="webhook-detail-mono">{propelId}</span>
                  ) : (
                    "—"
                  )}
                </DetailRow>
                {billingName ? (
                  <DetailRow label={w.colBillingName}>{billingName}</DetailRow>
                ) : null}
                {billingPhone ? (
                  <DetailRow label={w.colBillingPhone} highlight>
                    {billingPhone}
                  </DetailRow>
                ) : null}
                {billingCompany ? (
                  <DetailRow label={w.colCompany}>{billingCompany}</DetailRow>
                ) : null}
                {billingAddress ? (
                  <DetailRow label={w.colBillingAddress} span>
                    {billingAddress}
                  </DetailRow>
                ) : null}
                {claroUserType === "individual" && clientPhone ? (
                  <DetailRow label={w.colClientPhone} highlight>
                    {clientPhone}
                  </DetailRow>
                ) : null}
              </dl>
            </section>

            {showClientPanel ? (
              <section className="webhook-detail-panel">
                <h3 className="webhook-detail-panel__title">{w.clientPanel}</h3>
                <dl className="webhook-detail-fields">
                  <DetailRow label={w.colClientName} highlight>
                    {clientName ?? "—"}
                  </DetailRow>
                  <DetailRow label={w.colClientEmail}>{clientEmail ?? "—"}</DetailRow>
                  <DetailRow label={w.colClientPhone}>{clientPhone ?? "—"}</DetailRow>
                </dl>
              </section>
            ) : null}

            {showFirmReg ? (
              <section className="webhook-detail-panel">
                <h3 className="webhook-detail-panel__title">{w.firmRegPanel}</h3>
                <dl className="webhook-detail-fields">
                  <DetailRow label={w.colStateRegistration}>
                    {summary?.state_registration_number ?? "—"}
                  </DetailRow>
                  <DetailRow label={w.colBarRegistration}>
                    {summary?.bar_registration_number ?? "—"}
                  </DetailRow>
                  <DetailRow label={w.colBarredForPractice}>
                    {summary?.barred_for_practice ?? "—"}
                  </DetailRow>
                </dl>
              </section>
            ) : null}

            <section className="webhook-detail-panel">
              <h3 className="webhook-detail-panel__title">{w.orderPanel}</h3>
              <dl className="webhook-detail-fields">
                <DetailRow label={w.colOrderStatus}>{order?.status ?? "—"}</DetailRow>
                <DetailRow label={w.colOrderTotal}>{orderTotal ?? "—"}</DetailRow>
                <DetailRow label={w.colPayment}>
                  {summary?.payment_method_title ??
                    order?.payment_method_title ??
                    summary?.payment_method ??
                    order?.payment_method ??
                    "—"}
                </DetailRow>
                {couponLabel ? (
                  <DetailRow label={w.colCoupons}>{couponLabel}</DetailRow>
                ) : null}
              </dl>
            </section>

            <section className="webhook-detail-panel">
              <h3 className="webhook-detail-panel__title">{w.deliveryPanel}</h3>
              <dl className="webhook-detail-fields">
                <DetailRow label={w.colReceived}>
                  {detail.received_at ? formatPortalUtcDate(detail.received_at, lang) : "—"}
                </DetailRow>
                <DetailRow label={w.colProcessedAt}>
                  {detail.processed_at ? formatPortalUtcDate(detail.processed_at, lang) : "—"}
                </DetailRow>
                <DetailRow label={w.colAttempts}>{detail.processing_attempts}</DetailRow>
                <DetailRow label={w.colEvent}>{detail.event ?? "—"}</DetailRow>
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
                      <th scope="col">{w.colPortalAccess}</th>
                      <th scope="col">{w.colQty}</th>
                      <th scope="col">{w.colLineTotal}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((line) => (
                      <tr key={line.id ?? `${line.product_id}-${line.name}`}>
                        <td>{line.id ?? "—"}</td>
                        <td>
                          {line.name ?? "—"}
                          {line.product_id != null ? (
                            <span className="timeline-meta">
                              {" "}
                              (#{line.product_id}
                              {line.sku ? ` · ${line.sku}` : ""})
                            </span>
                          ) : line.sku ? (
                            <span className="timeline-meta"> ({line.sku})</span>
                          ) : null}
                        </td>
                        <td>{linePortalAccess(line) ?? "—"}</td>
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
                      <th scope="col">{w.colGrantee}</th>
                      <th scope="col">{w.colClientName}</th>
                      <th scope="col">{w.colClientPhone}</th>
                      <th scope="col">{w.colBillingPhone}</th>
                      <th scope="col">{w.colEntitlement}</th>
                      <th scope="col">{w.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grants.map((grant) => (
                      <tr key={grant.allocation_id}>
                        <td>{grant.grantee_email ?? "—"}</td>
                        <td>{grant.client_name ?? "—"}</td>
                        <td>{grant.client_mobile ?? "—"}</td>
                        <td>{grant.grantee_mobile ?? "—"}</td>
                        <td>{grant.entitlement_status ?? "—"}</td>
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
        </div>
      ) : null}
    </Modal>
  );
}