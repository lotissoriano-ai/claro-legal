import { auditActionLabel as actionLabel, auditFormatTime as formatTime, auditRecordLabel as recordLabel } from "@/modules/m4-locale";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAccessAudit, loadAdminMe, loadCaseAudit, type AdminAuditEvent } from "@/lib/admin";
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
              <td className="audit-reason">{event.reason ?? <span className="audit-muted">—</span>}</td>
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
  searchParams: Promise<{ access?: string; cases?: string; q?: string; record?: string }>;
}) {
  const { locale } = await params;
  const { language: lang, copy: c, toolbar, pager } = adminListChrome(locale);
  const RECORDS = adminAuditRecordFilters(lang);
  const query = await searchParams;
  const q = readQuery(query.q);
  const requested = readQuery(query.record, 60);
  const record = RECORDS.some((item) => item.value === requested) ? requested : "";
  const accessOffset = pageOffset(query.access);
  const caseOffset = pageOffset(query.cases);
  const [nav, me, access, cases] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAccessAudit(accessOffset, q, record),
    loadCaseAudit(caseOffset, q, record),
  ]);
  const path = `/${locale}/admin/audit`;

  return (
    <DashboardShell
      title={c.audit.title}
      subtitle={c.audit.subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <ListToolbar
        path={path}
        query={q}
        filter={record}
        filterName="record"
        filterLabel={c.audit.recordFilterLabel}
        filters={RECORDS}
        placeholder={c.audit.searchPlaceholder}
        toolbar={toolbar}
      />

      <Panel
        title={c.audit.accessPanel}
        hint={c.audit.accessHint}
        action={access.ok ? <span className="audit-count">{countLabel(access.data.total, c.audit)}</span> : undefined}
      >
        <p className="audit-intro">{c.audit.accessIntro}</p>
        {access.ok ? (
          <>
            <AuditTable events={access.data.events} searching={Boolean(q || record)} copy={c.audit} language={lang} />
            <Pager
              path={path}
              param="access"
              pages
              keep={{ q, record, cases: caseOffset }}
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

      <Panel
        title={c.audit.casesPanel}
        hint={c.audit.casesHint}
        action={cases.ok ? <span className="audit-count">{countLabel(cases.data.total, c.audit)}</span> : undefined}
      >
        <p className="audit-intro">{c.audit.casesIntro}</p>
        {cases.ok ? (
          <>
            <AuditTable events={cases.data.events} searching={Boolean(q || record)} copy={c.audit} language={lang} />
            <Pager
              path={path}
              param="cases"
              pages
              keep={{ q, record, access: accessOffset }}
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
    </DashboardShell>
  );
}