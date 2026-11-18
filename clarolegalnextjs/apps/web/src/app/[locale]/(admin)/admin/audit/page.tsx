import { actionLabel, formatTime, recordLabel } from "@/components/admin/auditFormat";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAccessAudit, loadAdminMe, loadCaseAudit, type AdminAuditEvent } from "@/lib/admin";

function person(event: AdminAuditEvent) {
  if (event.actor_email) return event.actor_email;
  if (event.actor_user_id) return "Staff";
  return "System";
}

function AuditTable({ events, searching }: { events: AdminAuditEvent[]; searching: boolean }) {
  if (events.length === 0) {
    return (
      <p className="audit-empty">
        {searching ? "No events match this search." : "No events recorded yet."}
      </p>
    );
  }
  return (
    <div className="audit-scroll">
      <table className="audit-table">
        <thead>
          <tr>
            <th scope="col">When</th>
            <th scope="col">Event</th>
            <th scope="col">Changed by</th>
            <th scope="col">Applies to</th>
            <th scope="col">Reason</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id}>
              <td className="audit-when">
                <time dateTime={event.occurred_at}>{formatTime(event.occurred_at)}</time>
              </td>
              <td className="audit-action">{actionLabel(event.action)}</td>
              <td>{person(event)}</td>
              <td>{recordLabel(event.target_type)}</td>
              <td className="audit-reason">{event.reason ?? <span className="audit-muted">—</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const RECORDS = [
  { value: "app_user", label: "Account" },
  { value: "firm", label: "Firm" },
  { value: "firm_membership", label: "Firm membership" },
  { value: "entitlement", label: "Entitlement" },
  { value: "staff_role_grant", label: "Staff role" },
  { value: "questionnaire_version", label: "Questionnaire version" },
  { value: "questionnaire_draft", label: "Questionnaire draft" },
  { value: "matter", label: "Matter" },
  { value: "matter_answer", label: "Answer" },
];

function countLabel(total: number) {
  return `${total} ${total === 1 ? "event" : "events"}`;
}

export default async function AdminAuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ access?: string; cases?: string; q?: string; record?: string }>;
}) {
  const { locale } = await params;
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
      title="Audit log"
      subtitle="A record of staff changes. Accounts and questionnaires are listed separately."
      role={adminConsoleRole(me.ok ? me.data : null)}
      nav={nav}
    >
      <ListToolbar
        path={path}
        query={q}
        filter={record}
        filterName="record"
        filterLabel="Record"
        filters={RECORDS}
        placeholder="Event, person, or reason"
      />

      <Panel
        title="Access"
        hint="Staff account and entitlement actions recorded by the access API."
        action={access.ok ? <span className="audit-count">{countLabel(access.data.total)}</span> : undefined}
      >
        <p className="audit-intro">Accounts, firms, memberships, entitlements, and staff roles.</p>
        {access.ok ? (
          <>
            <AuditTable events={access.data.events} searching={Boolean(q || record)} />
            <Pager
              path={path}
              param="access"
              pages
              keep={{ q, record, cases: caseOffset }}
              offset={access.data.offset}
              limit={access.data.limit}
              total={access.data.total}
            />
          </>
        ) : (
          <p className="audit-empty">{access.message}</p>
        )}
      </Panel>

      <Panel
        title="Questionnaires and cases"
        hint="Draft edits, questionnaire steps, and case progress from the case API."
        action={cases.ok ? <span className="audit-count">{countLabel(cases.data.total)}</span> : undefined}
      >
        <p className="audit-intro">Drafts, published versions, customer approvals, and answer access.</p>
        {cases.ok ? (
          <>
            <AuditTable events={cases.data.events} searching={Boolean(q || record)} />
            <Pager
              path={path}
              param="cases"
              pages
              keep={{ q, record, access: accessOffset }}
              offset={cases.data.offset}
              limit={cases.data.limit}
              total={cases.data.total}
            />
          </>
        ) : (
          <p className="audit-empty">{cases.message}</p>
        )}
      </Panel>
    </DashboardShell>
  );
}
