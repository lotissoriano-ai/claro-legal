import Link from "next/link";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { questionnaireAdminLanguageOf, questionnaireAdminTextOf } from "@/modules/m4-locale";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadQuestionnaires, type QuestionnaireVersionSummary } from "@/lib/admin";
import { adminListChrome, adminQuestionnaireStatusFilters } from "@/modules/m4-locale";

const PAGE_SIZE = 10;

type Row = {
  code: string;
  title: string;
  synthetic: boolean;
  version: QuestionnaireVersionSummary;
};

export default async function AdminQuestionnairesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; status?: string }>;
}) {
  const { locale } = await params;
  const { language, copy: c, toolbar, pager } = adminListChrome(locale);
  const STATUSES = adminQuestionnaireStatusFilters(language);
  const query = await searchParams;
  const typed = readQuery(query.q);
  const q = typed.toLowerCase();
  const status = STATUSES.some((item) => item.value === readQuery(query.status, 20)) ? readQuery(query.status, 20) : "";
  const offset = pageOffset(query.offset);
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadQuestionnaires()]);
  const path = `/${locale}/admin/questionnaires`;
  const rows: Row[] = result.ok
    ? result.data.questionnaires.flatMap((questionnaire) => {
        const title = questionnaireAdminTextOf(questionnaire.title, language, questionnaire.code);
        return questionnaire.versions
          .filter((version) => !status || version.status === status)
          .filter((version) => {
            if (!q) return true;
            return `${title} ${questionnaire.code} ${version.version}`.toLowerCase().includes(q);
          })
          .map((version) => ({ code: questionnaire.code, title, synthetic: questionnaire.synthetic, version }));
      })
    : [];
  const visible = rows.slice(offset, offset + PAGE_SIZE);

  return (
    <DashboardShell
      title={c.questionnaires.title}
      subtitle={c.questionnaires.subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <ListToolbar path={path} query={typed} filter={status} filters={[...STATUSES]} placeholder={c.list.searchNameCode} toolbar={toolbar} />
      <Panel title={c.questionnaires.versions} action={result.ok ? <span className="audit-count">{c.questionnaires.versionsCount(rows.length)}</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : visible.length === 0 ? (
          <p className="audit-empty">{q || status ? c.questionnaires.emptySearch : c.questionnaires.empty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{c.questionnaires.colQuestionnaire}</th>
                  <th scope="col">{c.questionnaires.colVersion}</th>
                  <th scope="col">{c.questionnaires.colContent}</th>
                  <th scope="col">{c.questionnaires.colPublished}</th>
                  <th scope="col">{c.questionnaires.colCustomers}</th>
                  <th scope="col">{c.questionnaires.colStatus}</th>
                  <th scope="col"></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.version.version_id}>
                    <td>
                      <span className="audit-action">{row.title}</span>
                    </td>
                    <td>{row.version.version}</td>
                    <td>{row.synthetic ? c.questionnaires.synthetic : c.questionnaires.live}</td>
                    <td>
                      {row.version.published_at
                        ? new Date(row.version.published_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                        : "—"}
                    </td>
                    <td>
                      {row.version.customer_approvals === 0
                        ? c.questionnaires.notApproved
                        : c.questionnaires.approvedCount(row.version.customer_approvals)}
                    </td>
                    <td>
                      <StatusPill value={row.version.status} locale={locale} />
                    </td>
                    <td>
                      <Link className="admin-link" href={`/${locale}/admin/questionnaires/versions/${row.version.version_id}`}>
                        {c.actions.view}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {result.ok ? <Pager path={path} pages keep={{ q, status }} offset={offset} limit={PAGE_SIZE} total={rows.length} pager={pager} /> : null}
      </Panel>
    </DashboardShell>
  );
}
