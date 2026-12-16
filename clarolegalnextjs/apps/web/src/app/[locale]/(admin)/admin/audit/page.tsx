import { redirect } from "next/navigation";
import {
  auditActionLabel as actionLabel,
  auditFormatTime as formatTime,
  auditReasonLabel as reasonLabel,
  auditRecordLabel as recordLabel,
} from "@/modules/m4-locale";
import { AdminActivityDateToolbar } from "@/components/admin/AdminActivityDateToolbar";
import { AnalyticsExportButton } from "@/components/admin/AnalyticsExportButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminExportFilenames } from "@/lib/adminExportFilenames";
import {
  adminCanViewAccessAudit,
  adminCanViewAnyAudit,
  adminCanViewCaseAudit,
  adminConsoleRole,
  adminNavigation,
  loadAccessAudit,
  loadAdminMe,
  loadCaseAudit,
  type AdminAuditEvent,
} from "@/lib/admin";
import { adminAuditRecordFilters, adminListChrome, type AdminPortalCopy } from "@/modules/m4-locale";

function person(event: AdminAuditEvent, copy: AdminPortalCopy["audit"]) {
  if (event.actor_email) return event.actor_email;
  if (event.actor_user_id) return copy.staffActor;
  return copy.systemActor;
}

function AuditTable({
  events,
  searching,
  copy,
  language,
}: {
  events: AdminAuditEvent[];
  searching: boolean;
  copy: AdminPortalCopy["audit"];
  language: ReturnType<typeof adminListChrome>["language"];
}) {
  if (events.length === 0) {
    return <p className="audit-empty">{searching ? copy.emptySearch : copy.empty}</p>;
  }
  return (
    <div className="audit-scroll">
      <table className="audit-table">
        <thead>
          <tr>
            <th scope="col">{copy.colWhen}</th>
            <th scope="col">{copy.colEvent}</th>
            <th scope="col">{copy.colBy}</th>
            <th scope="col">{copy.colApplies}</th>
            <th scope="col">{copy.colReason}</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id}>
              <td className="audit-when">
                <time dateTime={event.occurred_at}>{formatTime(event.occurred_at, language)}</time>
              </td>
              <td className="audit-action">{actionLabel(event.action, language)}</td>
              <td>{person(event, copy)}</td>
              <td>{recordLabel(event.target_type, language)}</td>
              <td className="audit-reason">
                {event.reason ? reasonLabel(event.reason, language) : <span className="audit-muted">—</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function countLabel(total: number, copy: AdminPortalCopy["audit"]) {
  return copy.eventCount(total);
}

export default async function AdminAuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    access?: string;
    cases?: string;
    q?: string;
    record?: string;
    date_from?: string;
    date_to?: string;
  }>;
}) {
  const { locale } = await params;
  const { language: lang, copy: c, toolbar, pager } = adminListChrome(locale);
  const RECORDS = adminAuditRecordFilters(lang);
  const query = await searchParams;
  const q = readQuery(query.q);
  const requested = readQuery(query.record, 60);
  const record = RECORDS.some((item) => item.value === requested) ? requested : "";
  const dateFrom = readQuery(query.date_from, 10);
  const dateTo = readQuery(query.date_to, 10);
  const accessOffset = pageOffset(query.access);
  const caseOffset = pageOffset(query.cases);
  const [nav, me] = await Promise.all([adminNavigation(locale), loadAdminMe()]);
  if (me.ok && !adminCanViewAnyAudit(me.data)) {
    redirect(`/${locale}/admin/dashboard`);
  }
  const canAccess = me.ok && adminCanViewAccessAudit(me.data);
  const canCases = me.ok && adminCanViewCaseAudit(me.data);
  const [access, cases] = await Promise.all([
    canAccess
      ? loadAccessAudit(accessOffset, q, record, dateFrom, dateTo)
      : Promise.resolve({ ok: false as const, message: c.audit.accessIntro }),
    canCases
      ? loadCaseAudit(caseOffset, q, record, dateFrom, dateTo)
      : Promise.resolve({ ok: false as const, message: c.audit.casesIntro }),
  ]);
  const path = `/${locale}/admin/audit`;
  const preservePager = [
    { name: "access", value: String(accessOffset) },
    { name: "cases", value: String(caseOffset) },
    ...(record ? [{ name: "record", value: record }] : []),
  ];
  const searching = Boolean(q || record || dateFrom || dateTo);

  return (
    <DashboardShell
      title={c.audit.title}
      subtitle={c.audit.subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <div className="admin-list-filters">
        <ListToolbar
          key={`${q}-${record}-${dateFrom}-${dateTo}`}
          path={path}
          query={q}
          filter={record}
          filterName="record"
          filterLabel={c.audit.recordFilterLabel}
          filters={[...RECORDS]}
          placeholder={c.audit.searchPlaceholder}
          toolbar={toolbar}
          liveFilters
          preserveParams={preservePager}
        />
        <AdminActivityDateToolbar
          path={path}
          dateFrom={dateFrom}
          dateTo={dateTo}
          activityFromLabel={c.audit.activityFrom}
          activityToLabel={c.audit.activityTo}
          submitLabel={toolbar.submit}
          hiddenFields={preservePager}
        />
      </div>

      {canAccess || canCases ? (
        <div className="panel-actions">
          <div className="panel-actions__group">
            {canAccess ? (
              <AnalyticsExportButton
                label={c.audit.exportAccessCsv}
                exportingLabel={c.audit.exportCsvBusy}
                failedLabel={c.audit.exportCsvFailed}
                exportPath="/api/admin/audit/export"
                defaultFilename={adminExportFilenames.accessAudit}
              />
            ) : null}
            {canCases ? (
              <AnalyticsExportButton
                label={c.audit.exportCasesCsv}
                exportingLabel={c.audit.exportCsvBusy}
                failedLabel={c.audit.exportCsvFailed}
                exportPath="/api/admin/case-audit/export"
                defaultFilename={adminExportFilenames.caseAudit}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {canAccess ? (
      <Panel
        title={c.audit.accessPanel}
        hint={c.audit.accessHint}
        action={access.ok ? <span className="audit-count">{countLabel(access.data.total, c.audit)}</span> : undefined}
      >
        <p className="audit-intro">{c.audit.accessIntro}</p>
        {access.ok ? (
          <>
            <AuditTable events={access.data.events} searching={searching} copy={c.audit} language={lang} />
            <Pager
              path={path}
              param="access"
              pages
              keep={{ q, record, date_from: dateFrom, date_to: dateTo, cases: caseOffset }}
              offset={access.data.offset}
              limit={access.data.limit}
              total={access.data.total}
              pager={pager}
            />
          </>
        ) : (
          <p className="audit-empty">{access.message}</p>
        )}
      </Panel>
      ) : null}

      {canCases ? (
      <Panel
        title={c.audit.casesPanel}
        hint={c.audit.casesHint}
        action={cases.ok ? <span className="audit-count">{countLabel(cases.data.total, c.audit)}</span> : undefined}
      >
        <p className="audit-intro">{c.audit.casesIntro}</p>
        {cases.ok ? (
          <>
            <AuditTable events={cases.data.events} searching={searching} copy={c.audit} language={lang} />
            <Pager
              path={path}
              param="cases"
              pages
              keep={{ q, record, date_from: dateFrom, date_to: dateTo, access: accessOffset }}
              offset={cases.data.offset}
              limit={cases.data.limit}
              total={cases.data.total}
              pager={pager}
            />
          </>
        ) : (
          <p className="audit-empty">{cases.message}</p>
        )}
      </Panel>
      ) : null}
    </DashboardShell>
  );
}