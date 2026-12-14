import { redirect } from "next/navigation";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminCanViewSupportRequests,
  adminConsoleRole,
  adminNavigation,
  loadAdminMe,
  loadAdminSupportRequests,
} from "@/lib/admin";
import { adminListChrome, formatPortalUtcDate } from "@/modules/m4-locale";
import { supportAdminCopy } from "@/modules/m4-locale/copy/supportPortal";

export default async function AdminSupportPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { language, toolbar, pager } = adminListChrome(locale);
  const s = supportAdminCopy(language);
  const query = await searchParams;
  const q = readQuery(query.q);
  const offset = pageOffset(query.offset);
  const path = `/${locale}/admin/support`;

  const me = await loadAdminMe();
  if (!me.ok || !adminCanViewSupportRequests(me.data)) {
    redirect(`/${locale}/admin/dashboard`);
  }

  const [nav, data] = await Promise.all([
    adminNavigation(locale),
    loadAdminSupportRequests(offset, q),
  ]);

  const rows = data.ok ? data.data.requests : [];
  const total = data.ok ? data.data.total : 0;

  return (
    <DashboardShell
      title={s.title}
      subtitle={s.subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      {!data.ok ? <p className="signin-message">{data.message}</p> : null}
      <Panel title={s.title} hint="">
        <ListToolbar
          key={q}
          path={path}
          query={q}
          placeholder={s.searchPlaceholder}
          toolbar={toolbar}
        />
        {rows.length === 0 ? (
          <p className="audit-empty">{q ? s.emptySearch : s.empty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th scope="col">{s.colReceived}</th>
                  <th scope="col">{s.colReference}</th>
                  <th scope="col">{s.colContact}</th>
                  <th scope="col">{s.colTopic}</th>
                  <th scope="col">{s.colCallback}</th>
                  <th scope="col">{s.colSource}</th>
                  <th scope="col">{s.colStatus}</th>
                  <th scope="col">{s.colPreview}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="audit-when">
                      <time dateTime={row.created_at}>{formatPortalUtcDate(row.created_at, language)}</time>
                    </td>
                    <td className="webhook-detail-mono">{row.reference_code}</td>
                    <td>
                      <strong>{row.contact_name}</strong>
                      <br />
                      <span className="timeline-meta">{row.contact_email}</span>
                    </td>
                    <td>{s.topicLabels[row.topic] ?? row.topic}</td>
                    <td>{row.wants_callback ? s.callbackYes : s.callbackNo}</td>
                    <td>{s.sourceLabels[row.source_portal] ?? row.source_portal}</td>
                    <td>{row.status === "open" ? s.statusOpen : s.statusClosed}</td>
                    <td className="audit-reason">{row.message_preview}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager
          path={path}
          offset={offset}
          total={total}
          pageSize={50}
          copy={pager}
          preserveParams={q ? [{ name: "q", value: q }] : []}
        />
      </Panel>
    </DashboardShell>
  );
}