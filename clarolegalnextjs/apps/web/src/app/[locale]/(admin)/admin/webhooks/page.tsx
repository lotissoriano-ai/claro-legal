import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminActivityDateToolbar } from "@/components/admin/AdminActivityDateToolbar";
import { WebhookDetailButton } from "@/components/admin/WebhookDetailButton";
import { WebhookLogOpenQuery } from "@/components/admin/WebhookLogOpenQuery";
import { AnalyticsExportButton } from "@/components/admin/AnalyticsExportButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminExportFilenames } from "@/lib/adminExportFilenames";
import {
  adminCanViewWebhooks,
  adminConsoleRole,
  adminNavigation,
  loadAdminCommerceWebhooks,
  loadAdminMe,
} from "@/lib/admin";
import {
  adminListChrome,
  adminRouteLanguage,
  adminWebhookStatusFilters,
  adminWebhookTopicFilters,
  adminWebhookTopicLabel,
  formatPortalUtcDate,
} from "@/modules/m4-locale";

function readShopOrderId(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";
  return /^\d{1,12}$/.test(trimmed) ? trimmed : "";
}

export default async function AdminWebhooksPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    offset?: string;
    q?: string;
    status?: string;
    topic?: string;
    woo_order_id?: string;
    date_from?: string;
    date_to?: string;
  }>;
}) {
  const { locale } = await params;
  const { language, copy: c, toolbar, pager } = adminListChrome(locale);
  const w = c.webhooks;
  const STATUSES = adminWebhookStatusFilters(language);
  const TOPICS = adminWebhookTopicFilters(language, toolbar.all);
  const query = await searchParams;
  const q = readQuery(query.q);
  const statusRaw = readQuery(query.status, 20);
  const status = STATUSES.some((item) => item.value === statusRaw) ? statusRaw : "";
  const topicRaw = readQuery(query.topic, 80);
  const topic = TOPICS.some((item) => item.value === topicRaw) ? topicRaw : "";
  const shopOrderId = readShopOrderId(query.woo_order_id);
  const dateFrom = readQuery(query.date_from, 10);
  const dateTo = readQuery(query.date_to, 10);
  const offset = pageOffset(query.offset);
  const path = `/${locale}/admin/webhooks`;
  const hasActiveFilters = Boolean(q || status || topic || shopOrderId || dateFrom || dateTo);

  const me = await loadAdminMe();
  if (!me.ok || !adminCanViewWebhooks(me.data)) {
    redirect(`/${locale}/admin/dashboard`);
  }

  const [nav, data] = await Promise.all([
    adminNavigation(locale),
    loadAdminCommerceWebhooks(offset, q, status, topic, shopOrderId, dateFrom, dateTo),
  ]);

  const deliveries = data.ok ? data.data.deliveries : [];
  const total = data.ok ? data.data.total : 0;
  const note = data.ok ? data.data.note : null;

  const filterHiddenFields = [
    ...(shopOrderId ? [{ name: "woo_order_id", value: shopOrderId }] : []),
    ...(topic ? [{ name: "topic", value: topic }] : []),
    ...(status ? [{ name: "status", value: status }] : []),
    ...(q ? [{ name: "q", value: q }] : []),
  ];

  return (
    <DashboardShell
      title={w.title}
      subtitle={w.subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <Suspense fallback={null}>
        <WebhookLogOpenQuery locale={locale} />
      </Suspense>
      {!data.ok ? <p className="signin-message">{data.message}</p> : null}

      <div className="admin-list-filters">
        <ListToolbar
          key={`${q}-${status}-${topic}-${shopOrderId}`}
          path={path}
          query={q}
          placeholder={w.searchPlaceholder}
          liveFilters
          toolbar={toolbar}
          preserveParams={[
            ...(dateFrom ? [{ name: "date_from", value: dateFrom }] : []),
            ...(dateTo ? [{ name: "date_to", value: dateTo }] : []),
          ]}
          extraFields={[
            {
              name: "woo_order_id",
              label: w.orderFilterLabel,
              value: shopOrderId,
              placeholder: w.orderFilterPlaceholder,
              maxLength: 12,
            },
          ]}
          extraFilters={[
            {
              name: "status",
              label: w.statusFilterLabel,
              value: status,
              options: [{ value: "", label: toolbar.all }, ...STATUSES],
            },
            {
              name: "topic",
              label: w.topicFilterLabel,
              value: topic,
              options: TOPICS,
            },
          ]}
        />
        <AdminActivityDateToolbar
          path={path}
          dateFrom={dateFrom}
          dateTo={dateTo}
          activityFromLabel={w.receivedFrom}
          activityToLabel={w.receivedTo}
          submitLabel={toolbar.submit}
          hiddenFields={filterHiddenFields}
        />
      </div>

      <div className="panel-actions">
        <div className="panel-actions__group">
          <AnalyticsExportButton
            label={w.exportCsv}
            exportingLabel={w.exportCsvBusy}
            failedLabel={w.exportCsvFailed}
            exportPath="/api/admin/commerce/webhooks/export"
            defaultFilename={adminExportFilenames.purchaseLog}
          />
        </div>
      </div>

      <Panel
        title={w.panelTitle}
        hint={note ?? undefined}
        action={data.ok ? <span className="audit-count">{w.recordsCount(total)}</span> : undefined}
      >
        {deliveries.length === 0 ? (
          <p className="audit-empty">{hasActiveFilters ? w.emptySearch : w.empty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{w.colBuyer}</th>
                  <th scope="col">{w.colReceived}</th>
                  <th scope="col">{w.colDelivery}</th>
                  <th scope="col">{w.colOrderId}</th>
                  <th scope="col">{w.colTopic}</th>
                  <th scope="col">{w.colStatus}</th>
                  <th scope="col">{w.colPayload}</th>
                  <th scope="col" aria-hidden />
                </tr>
              </thead>
              <tbody>
                {deliveries.map((row) => (
                  <tr key={row.inbox_id}>
                    <td>{row.billing_email ?? "—"}</td>
                    <td className="audit-when">
                      {row.received_at ? (
                        <time dateTime={row.received_at}>
                          {formatPortalUtcDate(row.received_at, adminRouteLanguage(locale))}
                        </time>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="audit-reason">{row.delivery_id}</td>
                    <td>{row.woo_order_id ?? "—"}</td>
                    <td>{row.topic ? adminWebhookTopicLabel(row.topic, language) : "—"}</td>
                    <td>
                      <StatusPill value={row.processing_status} locale={locale} />
                    </td>
                    <td>{row.has_payload ? w.hasPayload : w.noPayload}</td>
                    <td>
                      <WebhookDetailButton inboxId={row.inbox_id} locale={locale} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager
          path={path}
          offset={offset}
          limit={10}
          total={total}
          keep={{ q, status, topic, woo_order_id: shopOrderId, date_from: dateFrom, date_to: dateTo }}
          pager={pager}
        />
      </Panel>
    </DashboardShell>
  );
}